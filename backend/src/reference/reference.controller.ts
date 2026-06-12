import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reference')
export class ReferenceController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('main-systems')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  mainSystems() {
    return this.prisma.mainSystem.findMany({
      where: { isActive: true },
      orderBy: { code: 'asc' },
    });
  }

  @Get('addon-groups')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  addonGroups() {
    return this.prisma.addonGroup.findMany({
      orderBy: { code: 'asc' },
    });
  }

  @Get('addon-systems')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  addonSystems(@Query('groupId') groupId?: string) {
    return this.prisma.addonSystem.findMany({
      where: {
        isActive: true,
        ...(groupId ? { groupId } : {}),
      },
      orderBy: { code: 'asc' },
    });
  }
}
