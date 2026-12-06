
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;

  @IsIn(['EMPLOYEE', 'EMPLOYER'])
  role: 'EMPLOYEE' | 'EMPLOYER';

  @IsOptional()
  @IsString()
  @MaxLength(150)
  organizationName?: string;
}
