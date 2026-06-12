import { PrismaService } from '../prisma/prisma.service';
import type { AuthUser } from '../auth/types';
import { CreateChatMessageDto } from './dto/create-chat-message.dto';
import { ListChatMessagesQuery } from './dto/list-chat-messages.query';
export declare class ChatService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    list(query: ListChatMessagesQuery): Promise<{
        id: string;
        text: string;
        createdAt: string;
        author: {
            id: string;
            fullName: string;
            role: import("@prisma/client").$Enums.UserRole;
        };
    }[]>;
    create(actor: AuthUser, dto: CreateChatMessageDto): Promise<{
        id: string;
        text: string;
        createdAt: string;
        author: {
            id: string;
            fullName: string;
            role: import("@prisma/client").$Enums.UserRole;
        };
    }>;
}
