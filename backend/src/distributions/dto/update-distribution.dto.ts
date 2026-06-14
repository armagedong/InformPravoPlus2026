import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateDistributionDto {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
