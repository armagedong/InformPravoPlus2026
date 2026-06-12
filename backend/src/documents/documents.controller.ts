import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/types';
import { DocumentsService } from './documents.service';
import { contentDispositionAttachment } from './content-disposition.util';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('requests')
export class DocumentsController {
  constructor(private readonly docs: DocumentsService) {}

  @Roles(UserRole.MANAGER, UserRole.OPERATOR, UserRole.ADMIN)
  @Get(':id/doc')
  async download(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const { buffer, filename } = await this.docs.renderRequestDocx(user, id);
    const contentType =
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', String(buffer.length));
    res.setHeader('Content-Disposition', contentDispositionAttachment(filename));
    res.end(buffer);
  }
}
