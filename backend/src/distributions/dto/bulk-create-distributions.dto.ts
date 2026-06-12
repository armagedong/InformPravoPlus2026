import { DistributionType } from '@prisma/client';
import { IsBoolean, IsEnum, IsString, Matches } from 'class-validator';

export class BulkCreateDistributionsDto {
  @IsString()
  @Matches(/^\d+$/)
  fromCode!: string;

  @IsString()
  @Matches(/^\d+$/)
  toCode!: string;

  @IsEnum(DistributionType)
  type!: DistributionType;

  @IsBoolean()
  isActive!: boolean;
}
