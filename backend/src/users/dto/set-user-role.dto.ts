import { UserRole } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class SetUserRoleDto {
  @IsEnum(UserRole)
  role!: UserRole;
}
