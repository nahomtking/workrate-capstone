
import { jest } from '@jest/globals';
import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

describe('WorkRate evaluation workflow (e2e)', () => {
  jest.setTimeout(60000);

  let app: INestApplication<App>;
  let prisma: PrismaService | undefined;

  let employerUserId: number | undefined;
  let employeeUserId: number | undefined;
  let otherEmployeeUserId: number | undefined;
  let organizationId: number | undefined;
  let employmentId: number | undefined;
  let evaluationId: number | undefined;

  beforeAll(async () => {
    if (
      !process.env.WORKRATE_TEST_DATABASE_URL ||
      process.env.DATABASE_URL !== process.env.WORKRATE_TEST_DATABASE_URL
    ) {
      throw new Error(
        'E2E tests require WORKRATE_TEST_DATABASE_URL and DATABASE_URL to match. Use your dedicated test database.',
      );
    }

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (prisma) {
      if (evaluationId) {
        await prisma.evaluationDispute.deleteMany({
          where: { evaluationId },
        });

        await prisma.evaluationResponse.deleteMany({
          where: { evaluationId },
        });

        await prisma.evaluationRating.deleteMany({
          where: { evaluationId },
        });

        await prisma.evaluation.deleteMany({
          where: { id: evaluationId },
        });
      }

      if (employmentId) {
        await prisma.employment.deleteMany({
          where: { id: employmentId },
        });
      }

      if (organizationId) {
        await prisma.organizationMember.deleteMany({
          where: { organizationId },
        });

        await prisma.organization.deleteMany({
          where: { id: organizationId },
        });
      }

      const userIds = [
        employerUserId,
        employeeUserId,
        otherEmployeeUserId,
      ].filter((id): id is number => id !== undefined);

      if (userIds.length > 0) {
        await prisma.employeeProfile.deleteMany({
          where: { userId: { in: userIds } },
        });

        await prisma.user.deleteMany({
          where: { id: { in: userIds } },
        });
      }
    }

    if (app) {
      await app.close();
    }
  });

  it('allows an employer to evaluate an employee and resolve an employee dispute', async () => {
    const api = request(app.getHttpServer());
    const suffix = Date.now();

    // Register an employer.
    const employerRegistration = await api
      .post('/auth/register')
      .send({
        name: 'E2E Employer',
        email: `e2e-employer-${suffix}@example.com`,
        password: 'TestPassword2026!',
        role: 'EMPLOYER',
        organizationName: `E2E Organization ${suffix}`,
      })
      .expect(201);

    employerUserId = employerRegistration.body.user.id;
    const employerToken = employerRegistration.body.accessToken;

    // Register the employee being evaluated.
    const employeeRegistration = await api
      .post('/auth/register')
      .send({
        name: 'E2E Employee',
        email: `e2e-employee-${suffix}@example.com`,
        password: 'TestPassword2026!',
        role: 'EMPLOYEE',
      })
      .expect(201);

    employeeUserId = employeeRegistration.body.user.id;
    const employeeToken = employeeRegistration.body.accessToken;

    // Register a different employee to test access restrictions.
    const otherEmployeeRegistration = await api
      .post('/auth/register')
      .send({
        name: 'Other E2E Employee',
        email: `e2e-other-${suffix}@example.com`,
        password: 'TestPassword2026!',
        role: 'EMPLOYEE',
      })
      .expect(201);

    otherEmployeeUserId = otherEmployeeRegistration.body.user.id;
    const otherEmployeeToken = otherEmployeeRegistration.body.accessToken;

    // Find the employer's organization and the employee's profile.
    const organization = await prisma!.organization.findFirst({
      where: {
        memberships: {
          some: { userId: employerUserId },
        },
      },
    });

    expect(organization).not.toBeNull();
    organizationId = organization!.id;

    const employeeProfile = await prisma!.employeeProfile.findUnique({
      where: { userId: employeeUserId },
    });

    expect(employeeProfile).not.toBeNull();

    // Simulate admin approval as test setup.
    await prisma!.organization.update({
      where: { id: organizationId },
      data: { verificationStatus: 'VERIFIED' },
    });

    // Employer creates an employment record.
    const employmentResponse = await api
      .post('/employments')
      .set('Authorization', `Bearer ${employerToken}`)
      .send({
        employeeProfileId: employeeProfile!.id,
        jobTitle: 'E2E Test Role',
        startDate: '2025-01-01',
        isCurrent: true,
      })
      .expect(201);

    employmentId = employmentResponse.body.id;

    // Employer verifies the employment record.
    await api
      .patch(`/employments/${employmentId}/verify`)
      .set('Authorization', `Bearer ${employerToken}`)
      .expect(200);

    // Employer submits an evaluation.
    const evaluationResponse = await api
      .post('/evaluations')
      .set('Authorization', `Bearer ${employerToken}`)
      .send({
        employmentId,
        title: 'E2E Performance Evaluation',
        ratings: [
          {
            category: 'WORK_QUALITY',
            score: 4,
            comment: 'Consistently produces good work.',
          },
          {
            category: 'TEAMWORK',
            score: 5,
            comment: 'Works effectively with colleagues.',
          },
        ],
      })
      .expect(201);

    evaluationId = evaluationResponse.body.id;

    // Employee can retrieve their evaluation.
    const employeeEvaluations = await api
      .get('/evaluations/me')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(200);

    const evaluation = employeeEvaluations.body.find(
      (item: { id: number }) => item.id === evaluationId,
    );

    expect(evaluation).toBeDefined();
    expect(evaluation.status).toBe('SUBMITTED');
    expect(evaluation.ratings).toHaveLength(2);

    // Employee can submit a response.
    const response = await api
      .post(`/evaluation-feedback/${evaluationId}/response`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({
        responseText:
          'I acknowledge this evaluation and would like to add context.',
      })
      .expect(201);

    expect(response.body.responseText).toContain('acknowledge');

    // A different employee cannot respond to this evaluation.
    await api
      .post(`/evaluation-feedback/${evaluationId}/response`)
      .set('Authorization', `Bearer ${otherEmployeeToken}`)
      .send({
        responseText: 'This response should not be accepted.',
      })
      .expect(404);

    // Employee can submit a dispute.
    const disputeResponse = await api
      .post('/evaluation-feedback/disputes')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({
        evaluationId,
        reason: 'Accuracy concern',
        details:
          'I would like to clarify the accuracy of this evaluation.',
      })
      .expect(201);

    const disputeId = disputeResponse.body.id;

    expect(disputeResponse.body.status).toBe('OPEN');

    // A different employee cannot dispute this evaluation.
    await api
      .post('/evaluation-feedback/disputes')
      .set('Authorization', `Bearer ${otherEmployeeToken}`)
      .send({
        evaluationId,
        reason: 'Unauthorized dispute',
        details:
          'This employee should not be allowed to dispute this evaluation.',
      })
      .expect(404);

    // Employer reviews and resolves the dispute.
    await api
      .patch(`/evaluation-feedback/disputes/${disputeId}`)
      .set('Authorization', `Bearer ${employerToken}`)
      .send({
        status: 'UNDER_REVIEW',
        resolution: 'The organization is reviewing this concern.',
      })
      .expect(200);

    const resolvedDispute = await api
      .patch(`/evaluation-feedback/disputes/${disputeId}`)
      .set('Authorization', `Bearer ${employerToken}`)
      .send({
        status: 'RESOLVED',
        resolution: 'The organization reviewed and addressed the concern.',
      })
      .expect(200);

    expect(resolvedDispute.body.status).toBe('RESOLVED');
  });
});
