import {
  IsEnum,
  IsISO8601,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export enum DecisionCategoryDto {
  EDUCATION = 'Education',
  CAREER = 'Career',
  TECHNOLOGY = 'Technology',
  PURCHASES = 'Purchases',
  BUSINESS = 'Business',
  PERSONAL = 'Personal',
  OTHER = 'Other',
}

export class CreateDecisionDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsEnum(DecisionCategoryDto)
  category!: DecisionCategoryDto;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  whyItMatters?: string;

  @IsOptional()
  @IsISO8601()
  deadline?: string;
}

export class UpdateDecisionDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsEnum(DecisionCategoryDto)
  category?: DecisionCategoryDto;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  whyItMatters?: string;

  @IsOptional()
  @IsISO8601()
  deadline?: string;

  @IsOptional()
  @IsEnum(['DRAFT', 'ACTIVE', 'AWAITING_COMPARISON', 'COMPLETED', 'ARCHIVED'])
  status?: 'DRAFT' | 'ACTIVE' | 'AWAITING_COMPARISON' | 'COMPLETED' | 'ARCHIVED';
}
