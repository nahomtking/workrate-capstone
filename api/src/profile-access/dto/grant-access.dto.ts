
import {
  IsDateString,
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';

export class GrantAccessDto {
  @IsInt()
  @Min(1)
  organizationId: number;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
