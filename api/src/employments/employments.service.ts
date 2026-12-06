
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  EmploymentStatus,
  MembershipRole,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmploymentDto } from './dto/create-employment.dto';

@Injectable()
export class EmploymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateEmploymentDto) {
    const membership = await this.prisma.organizationMember.findFirst({
      where: {
        userId,
        role: {
          in: [MembershipRole.OWNER, MembershipRole.HR_MANAGER],
        },
      },
      include: { organization: true },
    });

    if (!membership) {
      throw new ForbiddenException(
        'Only organization owners and HR managers can add employment records',
      );
    }

    const employee = await this.prisma.employeeProfile.findUnique({
      where: { id: dto.employeeProfileId },
    });

    if (!employee) {
      throw new NotFoundException('Employee profile not found');
    }

    if (employee.userId === userId) {
      throw new BadRequestException(
        'You cannot create an employment record for yourself',
      );
    }

    const startDate = new Date(dto.startDate);
    const endDate = dto.endDate ? new Date(dto.endDate) : null;
    const isCurrent = dto.isCurrent ?? !endDate;

    if (endDate && endDate < startDate) {
      throw new BadRequestException(
        'Employment end date cannot be before its start date',
      );
    }

    if (isCurrent && endDate) {
      throw new BadRequestException(
        'Current employment cannot have an end date',
      );
    }

    return this.prisma.employment.create({
      data: {
        employeeProfileId: employee.id,
        organizationId: membership.organizationId,
        jobTitle: dto.jobTitle,
        startDate,
        endDate,
        isCurrent,
        verificationStatus: EmploymentStatus.PENDING,
      },
    });
  }

  async findMyEmployments(userId: number) {
    return this.prisma.employment.findMany({
      where: {
        employeeProfile: { userId },
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            verificationStatus: true,
          },
        },
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async findOrganizationEmployments(userId: number) {
    const membership = await this.prisma.organizationMember.findFirst({
      where: { userId },
    });

    if (!membership) {
      throw new ForbiddenException('Organization membership required');
    }

    return this.prisma.employment.findMany({
      where: { organizationId: membership.organizationId },
      include: {
        employeeProfile: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async verify(userId: number, employmentId: number) {
    const employment = await this.prisma.employment.findUnique({
      where: { id: employmentId },
    });

    if (!employment) {
      throw new NotFoundException('Employment record not found');
    }

    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId: employment.organizationId,
        },
      },
    });

    if (
  !membership ||
  (membership.role !== MembershipRole.OWNER &&
    membership.role !== MembershipRole.HR_MANAGER)
) {
      throw new ForbiddenException(
        'Only an organization owner or HR manager can verify employment',
      );
    }

    if (employment.verificationStatus !== EmploymentStatus.PENDING) {
      throw new BadRequestException(
        'Only pending employment records can be verified',
      );
    }

    return this.prisma.employment.update({
      where: { id: employmentId },
      data: { verificationStatus: EmploymentStatus.VERIFIED },
    });
  }
}
