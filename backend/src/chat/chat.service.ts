import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthUser } from '../auth/types';
import { CreateChatMessageDto } from './dto/create-chat-message.dto';
import { ListChatMessagesQuery } from './dto/list-chat-messages.query';

const authorSelect = {
  id: true,
  fullName: true,
  role: true,
} as const;

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListChatMessagesQuery) {
    const limit = query.limit ?? 100;
    const after = query.after ? new Date(query.after) : undefined;

    const messages = after
      ? await this.prisma.chatMessage.findMany({
          where: { createdAt: { gt: after } },
          orderBy: { createdAt: 'asc' },
          take: limit,
          include: { author: { select: authorSelect } },
        })
      : (
          await this.prisma.chatMessage.findMany({
            orderBy: { createdAt: 'desc' },
            take: limit,
            include: { author: { select: authorSelect } },
          })
        ).reverse();

    return messages.map((m) => ({
      id: m.id,
      text: m.text,
      createdAt: m.createdAt.toISOString(),
      author: m.author,
    }));
  }

  async create(actor: AuthUser, dto: CreateChatMessageDto) {
    const message = await this.prisma.chatMessage.create({
      data: {
        authorId: actor.id,
        text: dto.text.trim(),
      },
      include: { author: { select: authorSelect } },
    });

    return {
      id: message.id,
      text: message.text,
      createdAt: message.createdAt.toISOString(),
      author: message.author,
    };
  }
}
