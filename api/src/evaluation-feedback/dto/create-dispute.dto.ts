
import {
  IsInt,
  IsString,
  MaxLength,
  MinLength,
  Min,
} from 'class-validator';

export class CreateDisputeDto {
  @IsInt()
  @Min(1)
  evaluationId: number;

  @IsString()
  @MinLength(3)
  @MaxLength(200)
  reason: string;

  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  details: string;
}
