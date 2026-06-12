import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateAddonDto } from './dto/create-addon.dto';
import { UpdateAddonDto } from './dto/update-addon.dto';
import { AddonsService } from './addons.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('addons')
export class AddonsController {
  constructor(private readonly addons: AddonsService) {}

  @Get()
  @Roles(UserRole.MANAGER, UserRole.OPERATOR, UserRole.ADMIN)
  listActive() {
    return this.addons.listActive();
  }

  @Get('admin')
  @Roles(UserRole.ADMIN)
  listAll() {
    return this.addons.listAll();
  }

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateAddonDto) {
    return this.addons.create(dto);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateAddonDto) {
    return this.addons.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  delete(@Param('id') id: string) {
    return this.addons.delete(id);
  }
}
