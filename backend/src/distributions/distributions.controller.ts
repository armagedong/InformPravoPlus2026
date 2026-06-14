import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { DistributionType, UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UseGuards } from '@nestjs/common';
import { DistributionsService } from './distributions.service';
import { BulkCreateDistributionsDto } from './dto/bulk-create-distributions.dto';
import { CreateDistributionDto } from './dto/create-distribution.dto';
import { UpdateDistributionDto } from './dto/update-distribution.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('distributions')
export class DistributionsController {
  constructor(private readonly dists: DistributionsService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  listAll() {
    return this.dists.listAll();
  }

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateDistributionDto) {
    return this.dists.create(dto);
  }

  @Post('bulk')
  @Roles(UserRole.ADMIN)
  bulkCreate(@Body() dto: BulkCreateDistributionsDto) {
    return this.dists.bulkCreate(dto);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateDistributionDto) {
    return this.dists.update(id, {
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
    });
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  delete(@Param('id') id: string) {
    return this.dists.delete(id);
  }

  @Get('occupied')
  @Roles(UserRole.MANAGER, UserRole.OPERATOR, UserRole.ADMIN)
  getOccupied() {
    return this.dists.getOccupied();
  }

  @Get('available')
  @Roles(UserRole.MANAGER, UserRole.OPERATOR, UserRole.ADMIN)
  getAvailable(
    @Query('start') start: string,
    @Query('end') end: string,
    @Query('type') type?: DistributionType,
  ) {
    return this.dists.getAvailable({
      start,
      end,
      type,
    });
  }

  @Get('status')
  @Roles(UserRole.MANAGER, UserRole.OPERATOR, UserRole.ADMIN)
  getStatus(@Query('at') at?: string, @Query('type') type?: DistributionType) {
    return this.dists.getStatusAt({ at, type });
  }
}
