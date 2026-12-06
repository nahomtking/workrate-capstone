
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  EmploymentStatus,
  EvaluationStatus,
  MembershipRole,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';

@Injectable()
export class EvaluationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateEvaluationDto) {
    const employment = await this.prisma.employment.findUnique({
      where: { id: dto.employmentId },
      include: { employeeProfile: true },
    });

    if (!employment) {
      throw new NotFoundException('Employment record not found');
    }

    if (employment.verificationStatus !== EmploymentStatus.VERIFIED) {
      throw new BadRequestException(
        'Only verified employment can receive an evaluation',
      );
    }

    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId: employment.organizationId,
        },
      },
      include: { organization: true },
    });

    if (!membership) {
      throw new ForbiddenException(
        'You are not a member of this organization',
      );
    }

    if (
      ![
        MembershipRole.OWNER,
        MembershipRole.HR_MANAGER,
        MembershipRole.EVALUATOR,
      ].includes(membership.role)
    ) {
      throw new ForbiddenException(
        'You are not authorized to submit evaluations',
      );
    }

    if (employment.employeeProfile.userId === userId) {
      throw new ForbiddenException(
        'You cannot evaluate your own employment record',
      );
    }

    if (
      membership.organization.verificationStatus !== 'VERIFIED'
    ) {
      throw new ForbiddenException(
        'The organization must be verified before submitting evaluations',
      );
    }

    const categories = dto.ratings.map((rating) => rating.category);

    if (new Set(categories).size !== categories.length) {
      throw new BadRequestException(
        'Each rating category can only appear once',
      );
    }

    for (const rating of dto.ratings) {
      if (rating.notObserved && rating.score !== undefined) {
        throw new BadRequestException(
          'A rating marked not observed cannot have a score',
        );
      }

      if (!rating.notObserved && rating.score === undefined) {
        throw new BadRequestException(
          'Provide a score or mark the category as not observed',
        );
      }
    }

    const existing = await this.prisma.evaluation.findFirst({
      where: { employmentId: employment.id },
    });

    if (existing) {
      throw new BadRequestException(
        'An evaluation already exists for this employment record',
      );
    }

    return this.prisma.evaluation.create({
      data: {
        employeeProfileId: employment.employeeProfileId,
        organizationId: employment.organizationId,
        employmentId: employment.id,
        evaluatorMembershipId: membership.id,
        createdByUserId: userId,
        title: dto.title,
        status: EvaluationStatus.SUBMITTED,
        submittedAt: new Date(),
        ratings: {
          create: dto.ratings.map((rating) => ({
            category: rating.category,
            score: rating.notObserved ? null : rating.score,
            notObserved: rating.notObserved ?? false,
            comment: rating.comment,
          })),
        },
      },
      include: {
        ratings: true,
      },
    });
  }

  async findMyEvaluations(userId: number) {
    return this.prisma.evaluation.findMany({
      where: {
        employeeProfile: {
          userId,
        },
      },
      include: {
        ratings: true,
        response: true,
        organization: {
          select: {
            id: true,
            name: true,
            verificationStatus: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
