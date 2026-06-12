import { PrismaService } from '../prisma/prisma.service';
export declare class ReferenceController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    mainSystems(): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        systemKind: import("@prisma/client").$Enums.SystemKind | null;
        classification: import("@prisma/client").$Enums.SystemClassification | null;
        title: string;
    }[]>;
    addonGroups(): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        title: string;
    }[]>;
    addonSystems(groupId?: string): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        title: string;
        groupId: string;
    }[]>;
}
