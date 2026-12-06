
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  DisputeStatus,
  MembershipRole,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResponseDto } from './dto/create-response.dto';
import { CreateDisputeDto } from './dto/create-dispute.dto';
import { ResolveDisputeDto } from './dto/resolve-dispute.dto';

@Injectable()
export class EvaluationFeedbackService {
  constructor(private readonly prisma: PrismaService) {}

  async createOrUpdateResponse(
    userId: number,
    evaluationId: number,
    dto: CreateResponseDto,
  ) {
    const evaluation = await this.prisma.evaluation.findFirst({
      where: {
        id: evaluationId,
        employeeProfile: { userId },
        status: 'SUBMITTED',
      },
    });

    if (!evaluation) {
      throw new NotFoundException(
        'Submitted evaluation not found for your account',
      );
    }

    return this.prisma.evaluationResponse.upsert({
      where: { evaluationId },
      create: {
        evaluationId,
        responseText: dto.responseText,
      },
      update: {
        responseText: dto.responseText,
      },
    });
  }

  async createDispute(userId: number, dto: CreateDisputeDto) {
    const evaluation = await this.prisma.evaluation.findFirst({
      where: {
        id: dto.evaluationId,
        employeeProfile: { userId },
        status: 'SUBMITTED',
      },
    });

    if (!evaluation) {
      throw new NotFoundException(
        'Submitted evaluation not found for your account',
      );
    }

    const existingDispute =
      await this.prisma.evaluationDispute.findFirst({
        where: {
          evaluationId: evaluation.id,
          employeeProfileId: evaluation.employeeProfileId,
          status: {
            in: [DisputeStatus.OPEN, DisputeStatus.UNDER_REVIEW],
          },
        },
      });

    if (existingDispute) {
      throw new BadRequestException(
        'An active dispute already exists for this evaluation',
      );
    }

    return this.prisma.evaluationDispute.create({
      data: {
        evaluationId: evaluation.id,
        employeeProfileId: evaluation.employeeProfileId,
        reason: dto.reason,
        details: dto.details,
      },
    });
  }

  async findMyDisputes(userId: number) {
    return this.prisma.evaluationDispute.findMany({
      where: {
        employeeProfile: { userId },
      },
      include: {
        evaluation: {
          select: {
            id: true,
            title: true,
            organization: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOrganizationDisputes(userId: number) {
    const membership = await this.prisma.organizationMember.findFirst({
      where: { userId },
    });

    if (!membership) {
      throw new ForbiddenException('Organization membership required');
    }

    if (
      membership.role !== MembershipRole.OWNER &&
      membership.role !== MembershipRole.HR_MANAGER
    ) {
      throw new ForbiddenException(
        'Only organization owners and HR managers can review disputes',
      );
    }

    return this.prisma.evaluationDispute.findMany({
      where: {
        evaluation: {
          organizationId: membership.organizationId,
        },
      },
      include: {
        evaluation: {
          select: {
            id: true,
            title: true,
            organizationId: true,
          },
        },
        employeeProfile: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async resolveDispute(
    userId: number,
    disputeId: number,
    dto: ResolveDisputeDto,
  ) {
    if (
      dto.status !== DisputeStatus.UNDER_REVIEW &&
      dto.status !== DisputeStatus.RESOLVED &&
      dto.status !== DisputeStatus.REJECTED
    ) {
      throw new BadRequestException('Invalid dispute status transition');
    }

    const dispute = await this.prisma.evaluationDispute.findUnique({
      where: { id: disputeId },
      include: {
        evaluation: true,
      },
    });

    if (!dispute) {
      throw new NotFoundException('Dispute not found');
    }

    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId: dispute.evaluation.organizationId,
        },
      },
    });

    if (
      !membership ||
      (membership.role !== MembershipRole.OWNER &&
        membership.role !== MembershipRole.HR_MANAGER)
    ) {
      throw new ForbiddenException(
        'Only the issuing organization owner or HR manager can review this dispute',
      );
    }

    if (
      dispute.status !== DisputeStatus.OPEN &&
      dispute.status !== DisputeStatus.UNDER_REVIEW
    ) {
      throw new BadRequestException(
        'This dispute has already been closed',
      );
    }

    return this.prisma.evaluationDispute.update({
      where: { id: disputeId },
      data: {
        status: dto.status,
        resolution: dto.resolution,
      },
    });
  }
}
