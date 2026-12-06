
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateOrganizationDto } from './dto/update-organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  private async getMembership(userId: number) {
    const membership = await this.prisma.organizationMember.findFirst({
      where: { userId },
      include: { organization: true },
    });

    if (!membership) {
      throw new NotFoundException('Organization membership not found');
    }

    return membership;
  }

  async getMyOrganization(userId: number) {
    const membership = await this.getMembership(userId);

    return membership.organization;
  }

  async updateMyOrganization(
    userId: number,
    dto: UpdateOrganizationDto,
  ) {
    const membership = await this.getMembership(userId);

    if (!['OWNER', 'HR_MANAGER'].includes(membership.role)) {
      throw new ForbiddenException(
        'You do not have permission to update this organization',
      );
    }

    return this.prisma.organization.update({
      where: { id: membership.organizationId },
      data: {
        name: dto.name,
        description: dto.description,
        website: dto.website,
        location: dto.location,
      },
    });
  }
}
