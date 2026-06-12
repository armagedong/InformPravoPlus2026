import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthUser } from '../auth/types';
export declare class DocumentsService {
    private readonly prisma;
    private readonly config;
    constructor(prisma: PrismaService, config: ConfigService);
    private resolveTemplatePath;
    private loadRequestForDoc;
    private buildDocxData;
    private renderFromTemplate;
    renderRequestDocx(current: AuthUser, requestId: string): Promise<{
        buffer: Buffer<ArrayBufferLike>;
        filename: string;
    }>;
}
