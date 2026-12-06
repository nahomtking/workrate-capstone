
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RatingCategory } from '@prisma/client';

class EvaluationRatingDto {
  @IsEnum(RatingCategory)
  category: RatingCategory;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  score?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;

  @IsOptional()
  notObserved?: boolean;
}

export class CreateEvaluationDto {
  @IsInt()
  @Min(1)
  employmentId: number;

  @IsString()
  @MaxLength(150)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  overallFeedback?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => EvaluationRatingDto)
  ratings: EvaluationRatingDto[];
}
