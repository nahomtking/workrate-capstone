import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';
import { UpdateOrganizationVerificationDto } from './dto/update-organization-verification.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('organizations/pending')
  getPendingOrganizations() {
    return this.adminService.getPendingOrganizations();
  }

  @Patch('organizations/:id/verification')
  updateOrganizationVerification(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrganizationVerificationDto,
  ) {
    return this.adminService.updateOrganizationVerification(
      id,
      dto.status,
    );
  }
}
