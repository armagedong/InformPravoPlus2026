import { CreateAddonDto } from './dto/create-addon.dto';
import { UpdateAddonDto } from './dto/update-addon.dto';
import { AddonsService } from './addons.service';
export declare class AddonsController {
    private readonly addons;
    constructor(addons: AddonsService);
    listActive(): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        title: string;
        description: string | null;
        requiresDistribution: boolean;
    }[]>;
    listAll(): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        title: string;
        description: string | null;
        requiresDistribution: boolean;
    }[]>;
    create(dto: CreateAddonDto): import("@prisma/client").Prisma.Prisma__AddonClient<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        title: string;
        description: string | null;
        requiresDistribution: boolean;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, dto: UpdateAddonDto): import("@prisma/client").Prisma.Prisma__AddonClient<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        title: string;
        description: string | null;
        requiresDistribution: boolean;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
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
