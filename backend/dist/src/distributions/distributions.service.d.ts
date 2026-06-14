import { DistributionType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
type WithBigintCode = {
    code: bigint;
};
type WithNumberCode<T extends WithBigintCode> = Omit<T, 'code'> & {
    code: number;
};
export declare class DistributionsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    listAll(): Promise<WithNumberCode<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: bigint;
        type: import("@prisma/client").$Enums.DistributionType;
        addonGroupId: string | null;
        systemKind: import("@prisma/client").$Enums.SystemKind | null;
        classification: import("@prisma/client").$Enums.SystemClassification | null;
    }>[]>;
    create(input: {
        code: string;
        type: DistributionType;
        isActive?: boolean;
    }): Promise<WithNumberCode<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: bigint;
        type: import("@prisma/client").$Enums.DistributionType;
        addonGroupId: string | null;
        systemKind: import("@prisma/client").$Enums.SystemKind | null;
        classification: import("@prisma/client").$Enums.SystemClassification | null;
    }>>;
    bulkCreate(input: {
        fromCode: string;
        toCode: string;
        type: DistributionType;
        isActive: boolean;
    }): Promise<{
        created: number;
    }>;
    update(id: string, data: Prisma.DistributionUpdateInput): Promise<WithNumberCode<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        code: bigint;
        type: import("@prisma/client").$Enums.DistributionType;
        addonGroupId: string | null;
        systemKind: import("@prisma/client").$Enums.SystemKind | null;
        classification: import("@prisma/client").$Enums.SystemClassification | null;
    }>>;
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
    refreshExpiredBookings(): Promise<void>;
    getOccupied(): Promise<{
        distribution: WithNumberCode<{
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
    getStatusAt(params: {
        at?: string;
        type?: DistributionType;
    }): Promise<{
        distribution: WithNumberCode<{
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
        booking: {
            distribution: WithNumberCode<{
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
    getAvailable(params: {
        start: string;
        end: string;
        type?: DistributionType;
    }): Promise<WithNumberCode<{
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
    }>[]>;
}
export {};
