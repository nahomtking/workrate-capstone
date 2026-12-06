
import {
  Body,
  Controller,
  Get,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserData } from '../auth/decorators/current-user.decorator';
import { EmployeesService } from './employees.service';
import { UpdateEmployeeProfileDto } from './dto/update-employee-profile.dto';

@Controller('employees')
@UseGuards(JwtAuthGuard)
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get('me')
  getMyProfile(@CurrentUser() user: CurrentUserData) {
    return this.employeesService.getMyProfile(user.userId);
  }

  @Patch('me')
  updateMyProfile(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: UpdateEmployeeProfileDto,
  ) {
    return this.employeesService.updateMyProfile(user.userId, dto);
  }
}
