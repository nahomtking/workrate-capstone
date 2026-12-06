import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrganizationStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getPendingOrganizations() {
    return this.prisma.organization.findMany({
      where: {
        verificationStatus: OrganizationStatus.PENDING,
      },
      include: {
        memberships: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async updateOrganizationVerification(
    organizationId: number,
    status: 'VERIFIED' | 'REJECTED',
  ) {
    const organization = await this.prisma.organization.findFirst({
      where: {
        id: organizationId,
        verificationStatus: OrganizationStatus.PENDING,
      },
    });

    if (!organization) {
      throw new NotFoundException(
        'Pending organization not found',
      );
    }

    return this.prisma.organization.update({
      where: { id: organizationId },
      data: {
        verificationStatus:
          status === 'VERIFIED'
            ? OrganizationStatus.VERIFIED
            : OrganizationStatus.REJECTED,
      },
    });
  }
}
