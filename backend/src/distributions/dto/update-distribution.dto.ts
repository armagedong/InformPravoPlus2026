import { IsBoolean, IsOptional, IsString, Matches } from 'class-validator';

export class UpdateDistributionDto {
  @IsOptional()
  @IsString()
  @Matches(/^\d+$/)
  code?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
