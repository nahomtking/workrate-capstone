
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { EmployeesModule } from './employees/employees.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { EvaluationsModule } from './evaluations/evaluations.module';
import { EmploymentsModule } from './employments/employments.module';
import { ProfileAccessModule } from './profile-access/profile-access.module';
import { EvaluationFeedbackModule } from './evaluation-feedback/evaluation-feedback.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    EmployeesModule,
    OrganizationsModule,
    EvaluationsModule,
    EmploymentsModule,
    ProfileAccessModule,
    EvaluationFeedbackModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
