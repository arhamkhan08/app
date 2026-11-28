import { IsArray, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpsertReviewDto {
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  whatActuallyHappened?: string;

  @IsArray()
  @IsString({ each: true })
  correctExpectations!: string[];

  @IsString()
  @MinLength(2)
  @MaxLength(4000)
  whatChanged!: string;

  @IsArray()
  @IsString({ each: true })
  lessonsLearned!: string[];
}
