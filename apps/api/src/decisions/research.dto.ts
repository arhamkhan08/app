import { IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';

export class UpsertResearchDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  type!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(200)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  content?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  @MaxLength(2000)
  url?: string;

  @IsOptional()
  @IsString()
  optionId?: string;
}
