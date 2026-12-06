
import { Module } from '@nestjs/common';
import { EmploymentsController } from './employments.controller';
import { EmploymentsService } from './employments.service';

@Module({
  controllers: [EmploymentsController],
  providers: [EmploymentsService],
  exports: [EmploymentsService],
})
export class EmploymentsModule {}
