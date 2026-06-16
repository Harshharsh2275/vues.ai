import { IsString, IsEnum, IsArray, IsOptional, IsNumber } from 'class-validator';

export class CreateProfileDto {
  @IsString()
  niche: string;

  @IsEnum(['educational','entertainment','lifestyle','fashion','tech','fitness','food','travel','other'])
  contentType: string;

  @IsEnum(['beginner','intermediate','advanced','pro'])
  level: string;

  @IsArray()
  @IsOptional()
  equipment?: string[];

  @IsArray()
  @IsOptional()
  skills?: string[];

  @IsNumber()
  @IsOptional()
  postingFrequency?: number;

  @IsString()
  @IsOptional()
  targetAudience?: string;

  @IsArray()
  @IsOptional()
  goals?: string[];
}
