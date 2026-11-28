import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class UpsertOptionDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  advantages?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  disadvantages?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  cost?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  timeRequired?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  requirements?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
