import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class UpsertEvaluationDto {
  @IsInt()
  @Min(1)
  @Max(5)
  score!: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  rationale?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  evidence?: string;
}
