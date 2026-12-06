
import { Module } from '@nestjs/common';
import { ProfileAccessController } from './profile-access.controller';
import { ProfileAccessService } from './profile-access.service';

@Module({
  controllers: [ProfileAccessController],
  providers: [ProfileAccessService],
  exports: [ProfileAccessService],
})
export class ProfileAccessModule {}
