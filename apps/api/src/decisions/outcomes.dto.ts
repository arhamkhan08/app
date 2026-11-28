import { IsArray, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpsertOutcomeDto {
  @IsString()
  selectedOptionId!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(4000)
  reason!: string;

  @IsArray()
  @IsString({ each: true })
  considerations!: string[];

  @IsArray()
  @IsString({ each: true })
  remainingConcerns!: string[];

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  whatCouldChangeMind?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  expectedOutcome?: string;
}
