import { IsIn } from 'class-validator';

export class UpdateOrganizationVerificationDto {
  @IsIn(['VERIFIED', 'REJECTED'])
  status: 'VERIFIED' | 'REJECTED';
}
