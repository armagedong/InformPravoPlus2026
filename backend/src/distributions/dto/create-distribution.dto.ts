import { DistributionType } from '@prisma/client';
import { IsBoolean, IsEnum, IsOptional, IsString, Matches } from 'class-validator';

export class CreateDistributionDto {
  @IsString()
  @Matches(/^\d+$/)
  code!: string;

  @IsEnum(DistributionType)
  type!: DistributionType;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
