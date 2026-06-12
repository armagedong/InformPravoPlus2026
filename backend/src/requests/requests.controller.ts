import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RequestStatus, UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/types';
import { RequestsService } from './requests.service';
import { CreateRequestDto } from './dto/create-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import { AssignRequestDto } from './dto/assign-request.dto';
import { AssignBySystemsDto } from './dto/assign-by-systems.dto';
import { StatisticsQueryDto } from './dto/statistics-query.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('requests')
export class RequestsController {
  constructor(private readonly requests: RequestsService) {}

  @Get('inbox')
  @Roles(UserRole.OPERATOR, UserRole.ADMIN)
  inbox() {
    return this.requests.inboxForOperator();
  }

  @Roles(UserRole.MANAGER, UserRole.ADMIN)
  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateRequestDto) {
    return this.requests.create(user, dto);
  }

  @Get()
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('status') status?: RequestStatus,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.requests.findAll(user, { status, from, to });
  }

  @Get('statistics')
  @Roles(UserRole.MANAGER, UserRole.ADMIN)
  statistics(
    @CurrentUser() user: AuthUser,
    @Query() query: StatisticsQueryDto,
  ) {
    return this.requests.getStatistics(user, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.requests.findOne(user, id);
  }

  @Roles(UserRole.MANAGER, UserRole.ADMIN)
  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateRequestDto,
  ) {
    return this.requests.update(user, id, dto);
  }

  @Roles(UserRole.OPERATOR, UserRole.ADMIN)
  @Post(':id/assign')
  assign(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: AssignRequestDto,
  ) {
    return this.requests.assign(user, id, dto);
  }

  @Roles(UserRole.OPERATOR, UserRole.ADMIN)
  @Post(':id/assign-by-systems')
  assignBySystems(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: AssignBySystemsDto,
  ) {
    return this.requests.assignBySystems(user, id, dto);
  }

  @Roles(UserRole.OPERATOR, UserRole.ADMIN)
  @Post(':id/complete')
  complete(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.requests.complete(user, id);
  }
}
