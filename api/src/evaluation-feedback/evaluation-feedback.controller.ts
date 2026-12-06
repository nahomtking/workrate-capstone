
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
import { EvaluationFeedbackService } from './evaluation-feedback.service';
import { CreateResponseDto } from './dto/create-response.dto';
import { CreateDisputeDto } from './dto/create-dispute.dto';
import { ResolveDisputeDto } from './dto/resolve-dispute.dto';

@Controller('evaluation-feedback')
@UseGuards(JwtAuthGuard)
export class EvaluationFeedbackController {
  constructor(
    private readonly feedbackService: EvaluationFeedbackService,
  ) {}

  @Post(':id/response')
  createOrUpdateResponse(
    @CurrentUser() user: CurrentUserData,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateResponseDto,
  ) {
    return this.feedbackService.createOrUpdateResponse(
      user.userId,
      id,
      dto,
    );
  }

  @Post('disputes')
  createDispute(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: CreateDisputeDto,
  ) {
    return this.feedbackService.createDispute(user.userId, dto);
  }

  @Get('disputes/me')
  findMyDisputes(@CurrentUser() user: CurrentUserData) {
    return this.feedbackService.findMyDisputes(user.userId);
  }

  @Get('disputes/organization')
  findOrganizationDisputes(
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.feedbackService.findOrganizationDisputes(
      user.userId,
    );
  }

  @Patch('disputes/:id')
  resolveDispute(
    @CurrentUser() user: CurrentUserData,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResolveDisputeDto,
  ) {
    return this.feedbackService.resolveDispute(
      user.userId,
      id,
      dto,
    );
  }
}
