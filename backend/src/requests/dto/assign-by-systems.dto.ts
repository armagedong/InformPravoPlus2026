import {
  ArrayUnique,
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class AssignBySystemsDto {
  @IsString()
  @MaxLength(32)
  mainSystemCode!: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  addonSystemCodes?: string[];
}
