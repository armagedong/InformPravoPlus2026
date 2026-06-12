import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
export declare class AddonsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    listActive(): Prisma.PrismaPromise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        title: string;
        description: string | null;
        requiresDistribution: boolean;
    }[]>;
    listAll(): Prisma.PrismaPromise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        title: string;
        description: string | null;
        requiresDistribution: boolean;
    }[]>;
    create(dto: Prisma.AddonCreateInput): Prisma.Prisma__AddonClient<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        title: string;
        description: string | null;
        requiresDistribution: boolean;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    update(id: string, dto: Prisma.AddonUpdateInput): Prisma.Prisma__AddonClient<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        title: string;
        description: string | null;
        requiresDistribution: boolean;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    delete(id: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        title: string;
        description: string | null;
        requiresDistribution: boolean;
    }>;
}
