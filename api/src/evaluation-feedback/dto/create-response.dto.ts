
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateResponseDto {
  @IsString()
  @MinLength(5)
  @MaxLength(3000)
  responseText: string;
}
