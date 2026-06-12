import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AddonsService {
  constructor(private readonly prisma: PrismaService) {}

  listActive() {
    return this.prisma.addon.findMany({
      where: { isActive: true },
      orderBy: [{ title: 'asc' }],
    });
  }

  listAll() {
    return this.prisma.addon.findMany({
      orderBy: [{ isActive: 'desc' }, { title: 'asc' }],
    });
  }

  create(dto: Prisma.AddonCreateInput) {
    return this.prisma.addon.create({
      data: {
        code: dto.code.trim(),
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        requiresDistribution: !!dto.requiresDistribution,
        isActive: dto.isActive ?? true,
      },
    });
  }

  update(id: string, dto: Prisma.AddonUpdateInput) {
    return this.prisma.addon.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string) {
    const used = await this.prisma.requestAddon.count({
      where: { addonId: id },
    });
    if (used > 0) {
      throw new BadRequestException(
        'Addon is used in requests and cannot be deleted',
      );
    }
    return this.prisma.addon.delete({ where: { id } });
  }
}
