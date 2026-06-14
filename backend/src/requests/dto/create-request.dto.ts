import { SystemClassification, SystemKind } from '@prisma/client';
import {
  ArrayUnique,
  IsArray,
  IsDateString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateRequestDto {
  @IsString()
  @MaxLength(255)
  orgName!: string;

  @IsString()
  @MaxLength(100)
  federalRegNumber!: string;

  @IsEmail()
  clientEmail!: string;

  @IsDateString()
  installDate!: string;

  @IsString()
  @MaxLength(32)
  mainSystemCode!: string;

  @IsOptional()
  @IsEnum(SystemKind)
  systemKind?: SystemKind;

  @IsOptional()
  @IsEnum(SystemClassification)
  systemClassification?: SystemClassification;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  addonSystemCodes?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;

  // список допов по ID, создаётся отдельными записями RequestAddon
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  addonIds?: string[];
}
