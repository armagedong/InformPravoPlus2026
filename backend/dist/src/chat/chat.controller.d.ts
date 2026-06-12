import type { AuthUser } from '../auth/types';
import { ChatService } from './chat.service';
import { CreateChatMessageDto } from './dto/create-chat-message.dto';
import { ListChatMessagesQuery } from './dto/list-chat-messages.query';
export declare class ChatController {
    private readonly chat;
    constructor(chat: ChatService);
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
    create(user: AuthUser, dto: CreateChatMessageDto): Promise<{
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
