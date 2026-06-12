import { IsBoolean, IsOptional, IsString, Length } from 'class-validator';

export class UpdateAddonDto {
  @IsOptional()
  @IsString()
  @Length(1, 64)
  code?: string;

  @IsOptional()
  @IsString()
  @Length(1, 200)
  title?: string;

  @IsOptional()
  @IsString()
  @Length(0, 2000)
  description?: string;

  @IsOptional()
  @IsBoolean()
  requiresDistribution?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
