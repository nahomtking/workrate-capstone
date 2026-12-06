
import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateEmployeeProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  headline?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  location?: string;
}
