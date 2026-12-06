
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserData } from '../auth/decorators/current-user.decorator';
import { CreateEmploymentDto } from './dto/create-employment.dto';
import { EmploymentsService } from './employments.service';

@Controller('employments')
@UseGuards(JwtAuthGuard)
export class EmploymentsController {
  constructor(
    private readonly employmentsService: EmploymentsService,
  ) {}

  @Post()
  create(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: CreateEmploymentDto,
  ) {
    return this.employmentsService.create(user.userId, dto);
  }

  @Get('me')
  findMyEmployments(@CurrentUser() user: CurrentUserData) {
    return this.employmentsService.findMyEmployments(user.userId);
  }

  @Get('organization')
  findOrganizationEmployments(
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.employmentsService.findOrganizationEmployments(
      user.userId,
    );
  }

  @Patch(':id/verify')
  verify(
    @CurrentUser() user: CurrentUserData,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.employmentsService.verify(user.userId, id);
  }
}
