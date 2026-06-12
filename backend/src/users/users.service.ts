import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureNotLastAdmin(userId: string) {
    const target = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!target) throw new NotFoundException('User not found');
    if (target.role !== UserRole.ADMIN) return;

    const activeAdmins = await this.prisma.user.count({
      where: { role: UserRole.ADMIN, isActive: true, id: { not: userId } },
    });
    if (activeAdmins === 0) {
      throw new BadRequestException('Cannot remove last active admin');
    }
  }

  list() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
  }

  async create(input: {
    email: string;
    fullName: string;
    password: string;
    role: UserRole;
  }) {
    const passwordHash = await bcrypt.hash(input.password, 10);
    const email = input.email.toLowerCase();

    try {
      return await this.prisma.user.create({
        data: {
          email,
          fullName: input.fullName,
          role: input.role,
          passwordHash,
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2002') {
          throw new BadRequestException('Email already exists');
        }
      }
      throw e;
    }
  }

  async setRole(actorId: string, userId: string, role: UserRole) {
    if (actorId === userId) {
      throw new BadRequestException('Cannot change your own role');
    }
    await this.ensureNotLastAdmin(userId);

    return this.prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  async setActive(actorId: string, userId: string, isActive: boolean) {
    if (actorId === userId) {
      throw new BadRequestException('Cannot change your own active status');
    }
    if (!isActive) {
      await this.ensureNotLastAdmin(userId);
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  async delete(actorId: string, userId: string) {
    if (actorId === userId) {
      throw new BadRequestException('Cannot delete yourself');
    }
    await this.ensureNotLastAdmin(userId);

    try {
      return await this.prisma.user.delete({
        where: { id: userId },
        select: { id: true, email: true },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        // FK restriction might happen if user is referenced
        if (e.code === 'P2003') {
          throw new ForbiddenException(
            'User is referenced and cannot be deleted',
          );
        }
      }
      throw e;
    }
  }
}
