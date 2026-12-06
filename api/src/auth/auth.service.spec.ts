
import { jest } from '@jest/globals';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserRole, MembershipRole, OrganizationStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

describe('AuthService', () => {
  let authService: AuthService;

  const prisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    employeeProfile: {
      create: jest.fn(),
    },
    organization: {
      create: jest.fn(),
    },
    organizationMember: {
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const jwtService = {
    signAsync: jest.fn().mockResolvedValue('test-access-token'),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    prisma.$transaction.mockImplementation(
      async (callback: (tx: typeof prisma) => Promise<unknown>) =>
        callback(prisma),
    );

    authService = new AuthService(prisma as any, jwtService as any);
  });

  describe('register', () => {
    it('should register an employee and create an employee profile', async () => {
      prisma.organization.create.mockResolvedValue({ id: 10 } as any);
      prisma.user.findUnique.mockResolvedValue(null);

      prisma.user.create.mockResolvedValue({
        id: 1,
        email: 'employee@example.com',
        role: UserRole.EMPLOYEE,
      });

      const result = await authService.register({
        name: ' Test Employee ',
        email: 'EMPLOYEE@example.com',
        password: 'password123',
        role: 'EMPLOYEE',
      });

      expect(prisma.user.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          name: 'Test Employee',
          email: 'employee@example.com',
          role: UserRole.EMPLOYEE,
          passwordHash: expect.any(String),
        }),
      });

      const savedPassword =
        prisma.user.create.mock.calls[0][0].data.passwordHash;

      expect(await bcrypt.compare('password123', savedPassword)).toBe(true);

      expect(prisma.employeeProfile.create).toHaveBeenCalledWith({
        data: { userId: 1 },
      });

      expect(result).toEqual({
        accessToken: 'test-access-token',
        user: {
          id: 1,
          email: 'employee@example.com',
          role: UserRole.EMPLOYEE,
        },
      });
    });

    it('should reject duplicate email addresses', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: 'employee@example.com',
      });

      await expect(
        authService.register({
          name: 'Test Employee',
          email: 'employee@example.com',
          password: 'password123',
          role: 'EMPLOYEE',
        }),
      ).rejects.toThrow(ConflictException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('should register an employer and create an organization', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      prisma.user.create.mockResolvedValue({
        id: 2,
        email: 'employer@example.com',
        role: UserRole.EMPLOYER,
      });

      await authService.register({
        name: 'Test Employer',
        email: 'employer@example.com',
        password: 'password123',
        role: 'EMPLOYER',
        organizationName: ' Test Organization ',
      });

      expect(prisma.organization.create).toHaveBeenCalledWith({
        data: {
          name: 'Test Organization',
          verificationStatus: OrganizationStatus.PENDING,
        },
      });

      expect(prisma.organizationMember.create).toHaveBeenCalledWith({
        data: {
          userId: 2,
          organizationId: expect.any(Number),
          role: MembershipRole.OWNER,
        },
      });
    });

    it('should reject employer registration without an organization name', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        authService.register({
          name: 'Test Employer',
          email: 'employer@example.com',
          password: 'password123',
          role: 'EMPLOYER',
        }),
      ).rejects.toThrow(ConflictException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should log in with valid credentials', async () => {
      const passwordHash = await bcrypt.hash('password123', 12);

      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: 'employee@example.com',
        passwordHash,
        role: UserRole.EMPLOYEE,
      });

      const result = await authService.login({
        email: 'EMPLOYEE@example.com',
        password: 'password123',
      });

      expect(result).toEqual({
        accessToken: 'test-access-token',
        user: {
          id: 1,
          email: 'employee@example.com',
          role: UserRole.EMPLOYEE,
        },
      });

      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: 1,
        email: 'employee@example.com',
        role: UserRole.EMPLOYEE,
      });
    });

    it('should reject an incorrect password', async () => {
      const passwordHash = await bcrypt.hash('password123', 12);

      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: 'employee@example.com',
        passwordHash,
        role: UserRole.EMPLOYEE,
      });

      await expect(
        authService.login({
          email: 'employee@example.com',
          password: 'wrongpassword',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject an unknown email address', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        authService.login({
          email: 'unknown@example.com',
          password: 'password123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
