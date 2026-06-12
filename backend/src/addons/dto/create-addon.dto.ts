import { IsBoolean, IsOptional, IsString, Length } from 'class-validator';

export class CreateAddonDto {
  @IsString()
  @Length(1, 64)
  code!: string;

  @IsString()
  @Length(1, 200)
  title!: string;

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
