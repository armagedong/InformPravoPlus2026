import { DistributionType } from '@prisma/client';
import { DistributionsService } from './distributions.service';
import { BulkCreateDistributionsDto } from './dto/bulk-create-distributions.dto';
import { CreateDistributionDto } from './dto/create-distribution.dto';
import { UpdateDistributionDto } from './dto/update-distribution.dto';
export declare class DistributionsController {
    private readonly dists;
    constructor(dists: DistributionsService);
    listAll(): Promise<(Omit<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: bigint;
        type: import("@prisma/client").$Enums.DistributionType;
        addonGroupId: string | null;
        systemKind: import("@prisma/client").$Enums.SystemKind | null;
        classification: import("@prisma/client").$Enums.SystemClassification | null;
    }, "code"> & {
        code: number;
    })[]>;
    create(dto: CreateDistributionDto): Promise<Omit<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: bigint;
        type: import("@prisma/client").$Enums.DistributionType;
        addonGroupId: string | null;
        systemKind: import("@prisma/client").$Enums.SystemKind | null;
        classification: import("@prisma/client").$Enums.SystemClassification | null;
    }, "code"> & {
        code: number;
    }>;
    bulkCreate(dto: BulkCreateDistributionsDto): Promise<{
        created: number;
    }>;
    update(id: string, dto: UpdateDistributionDto): Promise<Omit<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: bigint;
        type: import("@prisma/client").$Enums.DistributionType;
        addonGroupId: string | null;
        systemKind: import("@prisma/client").$Enums.SystemKind | null;
        classification: import("@prisma/client").$Enums.SystemClassification | null;
    }, "code"> & {
        code: number;
    }>;
    delete(id: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: bigint;
        type: import("@prisma/client").$Enums.DistributionType;
        addonGroupId: string | null;
        systemKind: import("@prisma/client").$Enums.SystemKind | null;
        classification: import("@prisma/client").$Enums.SystemClassification | null;
    }>;
    getOccupied(): Promise<{
        distribution: Omit<{
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            code: bigint;
            type: import("@prisma/client").$Enums.DistributionType;
            addonGroupId: string | null;
            systemKind: import("@prisma/client").$Enums.SystemKind | null;
            classification: import("@prisma/client").$Enums.SystemClassification | null;
        }, "code"> & {
            code: number;
        };
        request: {
            id: string;
            systemKind: import("@prisma/client").$Enums.SystemKind;
            orgName: string;
            installDate: Date;
            systemClassification: import("@prisma/client").$Enums.SystemClassification;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        distributionId: string;
        status: import("@prisma/client").$Enums.BookingStatus;
        startAt: Date;
        endAt: Date;
        requestId: string;
    }[]>;
    getAvailable(start: string, end: string, type?: DistributionType): Promise<(Omit<{
        bookings: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            distributionId: string;
            status: import("@prisma/client").$Enums.BookingStatus;
            startAt: Date;
            endAt: Date;
            requestId: string;
        }[];
    } & {
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: bigint;
        type: import("@prisma/client").$Enums.DistributionType;
        addonGroupId: string | null;
        systemKind: import("@prisma/client").$Enums.SystemKind | null;
        classification: import("@prisma/client").$Enums.SystemClassification | null;
    }, "code"> & {
        code: number;
    })[]>;
    getStatus(at?: string, type?: DistributionType): Promise<{
        distribution: Omit<{
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            code: bigint;
            type: import("@prisma/client").$Enums.DistributionType;
            addonGroupId: string | null;
            systemKind: import("@prisma/client").$Enums.SystemKind | null;
            classification: import("@prisma/client").$Enums.SystemClassification | null;
        }, "code"> & {
            code: number;
        };
        booking: {
            distribution: Omit<{
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                code: bigint;
                type: import("@prisma/client").$Enums.DistributionType;
                addonGroupId: string | null;
                systemKind: import("@prisma/client").$Enums.SystemKind | null;
                classification: import("@prisma/client").$Enums.SystemClassification | null;
            }, "code"> & {
                code: number;
            };
            request: {
                id: string;
                systemKind: import("@prisma/client").$Enums.SystemKind;
                status: import("@prisma/client").$Enums.RequestStatus;
                orgName: string;
                installDate: Date;
                systemClassification: import("@prisma/client").$Enums.SystemClassification;
            };
            id: string;
            createdAt: Date;
            updatedAt: Date;
            distributionId: string;
            status: import("@prisma/client").$Enums.BookingStatus;
            startAt: Date;
            endAt: Date;
            requestId: string;
        } | null;
    }[]>;
}
