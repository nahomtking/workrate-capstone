
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserRole, MembershipRole, OrganizationStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    if (dto.role === 'EMPLOYER' && !dto.organizationName?.trim()) {
      throw new ConflictException(
        'Organization name is required for employer accounts',
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          name: dto.name.trim(),
          email: dto.email.toLowerCase(),
          passwordHash,
          role: dto.role === 'EMPLOYEE' ? UserRole.EMPLOYEE : UserRole.EMPLOYER,
        },
      });

      if (dto.role === 'EMPLOYEE') {
        await tx.employeeProfile.create({
          data: { userId: createdUser.id },
        });
      } else {
        const organization = await tx.organization.create({
          data: {
            name: dto.organizationName!.trim(),
            verificationStatus: OrganizationStatus.PENDING,
          },
        });

        await tx.organizationMember.create({
          data: {
            userId: createdUser.id,
            organizationId: organization.id,
            role: MembershipRole.OWNER,
          },
        });
      }

      return createdUser;
    });

    return this.createAuthResponse(user.id, user.email, user.role);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.createAuthResponse(user.id, user.email, user.role);
  }

  private async createAuthResponse(
    userId: number,
    email: string,
    role: UserRole,
  ) {
    const payload = { sub: userId, email, role };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: userId,
        email,
        role,
      },
    };
  }
}
