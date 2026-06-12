import { ArrayNotEmpty, IsArray, IsOptional, IsUUID } from 'class-validator';

export class AssignRequestDto {
  // обязательно хотя бы один дистрибутив
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  distributionIds!: string[];

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  addonIds?: string[];
}
