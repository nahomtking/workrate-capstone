
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserData } from '../auth/decorators/current-user.decorator';
import { GrantAccessDto } from './dto/grant-access.dto';
import { ProfileAccessService } from './profile-access.service';

@Controller('profile-access')
@UseGuards(JwtAuthGuard)
export class ProfileAccessController {
  constructor(
    private readonly profileAccessService: ProfileAccessService,
  ) {}

  @Post('grants')
  grantAccess(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: GrantAccessDto,
  ) {
    return this.profileAccessService.grantAccess(user.userId, dto);
  }

  @Get('grants/me')
  findMyAccessGrants(@CurrentUser() user: CurrentUserData) {
    return this.profileAccessService.findMyAccessGrants(user.userId);
  }

  @Delete('grants/:id')
  revokeAccess(
    @CurrentUser() user: CurrentUserData,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.profileAccessService.revokeAccess(user.userId, id);
  }

  @Get('logs/me')
  findMyAccessLogs(@CurrentUser() user: CurrentUserData) {
    return this.profileAccessService.findMyAccessLogs(user.userId);
  }

  @Get('profiles/:employeeProfileId')
  viewEmployeeProfile(
    @CurrentUser() user: CurrentUserData,
    @Param('employeeProfileId', ParseIntPipe)
    employeeProfileId: number,
  ) {
    return this.profileAccessService.viewEmployeeProfile(
      user.userId,
      employeeProfileId,
    );
  }
}
