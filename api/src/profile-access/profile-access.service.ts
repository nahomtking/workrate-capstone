
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GrantAccessDto } from './dto/grant-access.dto';

@Injectable()
export class ProfileAccessService {
  constructor(private readonly prisma: PrismaService) {}

  async grantAccess(userId: number, dto: GrantAccessDto) {
    const profile = await this.prisma.employeeProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Employee profile not found');
    }

    const organization = await this.prisma.organization.findUnique({
      where: { id: dto.organizationId },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    if (organization.verificationStatus !== 'VERIFIED') {
      throw new ForbiddenException(
        'Only verified organizations can receive profile access',
      );
    }

    const expiresAt = dto.expiresAt
      ? new Date(dto.expiresAt)
      : null;

    if (expiresAt && expiresAt <= new Date()) {
      throw new BadRequestException(
        'Access expiration must be in the future',
      );
    }

    const existingGrant =
      await this.prisma.profileAccessGrant.findFirst({
        where: {
          employeeProfileId: profile.id,
          organizationId: organization.id,
          revokedAt: null,
          OR: [
            { expiresAt: null },
            { expiresAt: { gt: new Date() } },
          ],
        },
      });

    if (existingGrant) {
      throw new BadRequestException(
        'This organization already has active access',
      );
    }

    return this.prisma.profileAccessGrant.create({
      data: {
        employeeProfileId: profile.id,
        organizationId: organization.id,
        grantedByUserId: userId,
        expiresAt,
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async revokeAccess(userId: number, grantId: number) {
    const profile = await this.prisma.employeeProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Employee profile not found');
    }

    const grant = await this.prisma.profileAccessGrant.findFirst({
      where: {
        id: grantId,
        employeeProfileId: profile.id,
      },
    });

    if (!grant) {
      throw new NotFoundException('Access grant not found');
    }

    if (grant.revokedAt) {
      throw new BadRequestException('Access has already been revoked');
    }

    return this.prisma.profileAccessGrant.update({
      where: { id: grant.id },
      data: { revokedAt: new Date() },
    });
  }

  async findMyAccessGrants(userId: number) {
    const profile = await this.prisma.employeeProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Employee profile not found');
    }

    return this.prisma.profileAccessGrant.findMany({
      where: { employeeProfileId: profile.id },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            verificationStatus: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMyAccessLogs(userId: number) {
    const profile = await this.prisma.employeeProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Employee profile not found');
    }

    return this.prisma.profileAccessLog.findMany({
      where: { employeeProfileId: profile.id },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
          },
        },
        actor: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { accessedAt: 'desc' },
    });
  }

  async viewEmployeeProfile(
    userId: number,
    employeeProfileId: number,
  ) {
    const membership = await this.prisma.organizationMember.findFirst({
      where: { userId },
      include: { organization: true },
    });

    if (!membership) {
      throw new ForbiddenException(
        'You must belong to an organization to view employee profiles',
      );
    }

    if (membership.organization.verificationStatus !== 'VERIFIED') {
      throw new ForbiddenException(
        'Your organization must be verified',
      );
    }

    const grant = await this.prisma.profileAccessGrant.findFirst({
      where: {
        employeeProfileId,
        organizationId: membership.organizationId,
        revokedAt: null,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } },
        ],
      },
    });

    if (!grant) {
      throw new ForbiddenException(
        'Your organization does not have active permission to view this profile',
      );
    }

    const profile = await this.prisma.employeeProfile.findUnique({
      where: { id: employeeProfileId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        employments: {
          where: { verificationStatus: 'VERIFIED' },
          include: {
            organization: {
              select: { id: true, name: true },
            },
          },
        },
        evaluations: {
          where: { status: 'SUBMITTED' },
          include: {
            ratings: true,
            organization: {
              select: { id: true, name: true },
            },
            response: true,
          },
          orderBy: { submittedAt: 'desc' },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException('Employee profile not found');
    }

    await this.prisma.profileAccessLog.create({
      data: {
        employeeProfileId,
        organizationId: membership.organizationId,
        actorUserId: userId,
        action: 'PROFILE_VIEWED',
      },
    });

    return profile;
  }
}
