import { RequestStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { DistributionsService } from '../distributions/distributions.service';
import type { AuthUser } from '../auth/types';
import { CreateRequestDto } from './dto/create-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import { AssignRequestDto } from './dto/assign-request.dto';
import { AssignBySystemsDto } from './dto/assign-by-systems.dto';
import { StatisticsQueryDto } from './dto/statistics-query.dto';
import type { ManagerStatistics } from './statistics.types';
export declare class RequestsService {
    private readonly prisma;
    private readonly distributions;
    constructor(prisma: PrismaService, distributions: DistributionsService);
    inboxForOperator(): Promise<({
        manager: {
            id: string;
            email: string;
            passwordHash: string;
            fullName: string;
            role: import("@prisma/client").$Enums.UserRole;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        addons: ({
            addon: {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                code: string;
                title: string;
                description: string | null;
                requiresDistribution: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            requestId: string;
            addonId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        systemKind: import("@prisma/client").$Enums.SystemKind;
        status: import("@prisma/client").$Enums.RequestStatus;
        managerId: string;
        operatorId: string | null;
        orgName: string;
        federalRegNumber: string;
        clientEmail: string;
        installDate: Date;
        systemClassification: import("@prisma/client").$Enums.SystemClassification;
        mainSystemCode: string | null;
        addonSystemCodes: string[];
        comment: string | null;
    })[]>;
    create(manager: AuthUser, dto: CreateRequestDto): Promise<{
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
        addons: {
            id: string;
            createdAt: Date;
            requestId: string;
            addonId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        systemKind: import("@prisma/client").$Enums.SystemKind;
        status: import("@prisma/client").$Enums.RequestStatus;
        managerId: string;
        operatorId: string | null;
        orgName: string;
        federalRegNumber: string;
        clientEmail: string;
        installDate: Date;
        systemClassification: import("@prisma/client").$Enums.SystemClassification;
        mainSystemCode: string | null;
        addonSystemCodes: string[];
        comment: string | null;
    }>;
    findAll(current: AuthUser, params: {
        status?: RequestStatus;
        from?: string;
        to?: string;
    }): Promise<({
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
        manager: {
            id: string;
            email: string;
            passwordHash: string;
            fullName: string;
            role: import("@prisma/client").$Enums.UserRole;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        operator: {
            id: string;
            email: string;
            passwordHash: string;
            fullName: string;
            role: import("@prisma/client").$Enums.UserRole;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        } | null;
        addons: ({
            addon: {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                code: string;
                title: string;
                description: string | null;
                requiresDistribution: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            requestId: string;
            addonId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        systemKind: import("@prisma/client").$Enums.SystemKind;
        status: import("@prisma/client").$Enums.RequestStatus;
        managerId: string;
        operatorId: string | null;
        orgName: string;
        federalRegNumber: string;
        clientEmail: string;
        installDate: Date;
        systemClassification: import("@prisma/client").$Enums.SystemClassification;
        mainSystemCode: string | null;
        addonSystemCodes: string[];
        comment: string | null;
    })[]>;
    findOne(current: AuthUser, id: string): Promise<{
        bookings: ({
            distribution: {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                code: bigint;
                type: import("@prisma/client").$Enums.DistributionType;
                addonGroupId: string | null;
                systemKind: import("@prisma/client").$Enums.SystemKind | null;
                classification: import("@prisma/client").$Enums.SystemClassification | null;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            distributionId: string;
            status: import("@prisma/client").$Enums.BookingStatus;
            startAt: Date;
            endAt: Date;
            requestId: string;
        })[];
        dinAssignments: ({
            distribution: {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                code: bigint;
                type: import("@prisma/client").$Enums.DistributionType;
                addonGroupId: string | null;
                systemKind: import("@prisma/client").$Enums.SystemKind | null;
                classification: import("@prisma/client").$Enums.SystemClassification | null;
            };
        } & {
            id: string;
            createdAt: Date;
            distributionId: string;
            requestId: string;
            systemCode: string;
            kind: import("@prisma/client").$Enums.RequestDinKind;
        })[];
        manager: {
            id: string;
            email: string;
            passwordHash: string;
            fullName: string;
            role: import("@prisma/client").$Enums.UserRole;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        operator: {
            id: string;
            email: string;
            passwordHash: string;
            fullName: string;
            role: import("@prisma/client").$Enums.UserRole;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        } | null;
        addons: ({
            addon: {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                code: string;
                title: string;
                description: string | null;
                requiresDistribution: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            requestId: string;
            addonId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        systemKind: import("@prisma/client").$Enums.SystemKind;
        status: import("@prisma/client").$Enums.RequestStatus;
        managerId: string;
        operatorId: string | null;
        orgName: string;
        federalRegNumber: string;
        clientEmail: string;
        installDate: Date;
        systemClassification: import("@prisma/client").$Enums.SystemClassification;
        mainSystemCode: string | null;
        addonSystemCodes: string[];
        comment: string | null;
    }>;
    update(current: AuthUser, id: string, dto: UpdateRequestDto): Promise<{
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
        addons: {
            id: string;
            createdAt: Date;
            requestId: string;
            addonId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        systemKind: import("@prisma/client").$Enums.SystemKind;
        status: import("@prisma/client").$Enums.RequestStatus;
        managerId: string;
        operatorId: string | null;
        orgName: string;
        federalRegNumber: string;
        clientEmail: string;
        installDate: Date;
        systemClassification: import("@prisma/client").$Enums.SystemClassification;
        mainSystemCode: string | null;
        addonSystemCodes: string[];
        comment: string | null;
    }>;
    assign(current: AuthUser, id: string, dto: AssignRequestDto): Promise<{
        bookings: ({
            distribution: {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                code: bigint;
                type: import("@prisma/client").$Enums.DistributionType;
                addonGroupId: string | null;
                systemKind: import("@prisma/client").$Enums.SystemKind | null;
                classification: import("@prisma/client").$Enums.SystemClassification | null;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            distributionId: string;
            status: import("@prisma/client").$Enums.BookingStatus;
            startAt: Date;
            endAt: Date;
            requestId: string;
        })[];
        addons: ({
            addon: {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                code: string;
                title: string;
                description: string | null;
                requiresDistribution: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            requestId: string;
            addonId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        systemKind: import("@prisma/client").$Enums.SystemKind;
        status: import("@prisma/client").$Enums.RequestStatus;
        managerId: string;
        operatorId: string | null;
        orgName: string;
        federalRegNumber: string;
        clientEmail: string;
        installDate: Date;
        systemClassification: import("@prisma/client").$Enums.SystemClassification;
        mainSystemCode: string | null;
        addonSystemCodes: string[];
        comment: string | null;
    }>;
    assignBySystems(current: AuthUser, id: string, dto: AssignBySystemsDto): Promise<{
        request: {
            bookings: ({
                distribution: {
                    id: string;
                    isActive: boolean;
                    createdAt: Date;
                    updatedAt: Date;
                    code: bigint;
                    type: import("@prisma/client").$Enums.DistributionType;
                    addonGroupId: string | null;
                    systemKind: import("@prisma/client").$Enums.SystemKind | null;
                    classification: import("@prisma/client").$Enums.SystemClassification | null;
                };
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                distributionId: string;
                status: import("@prisma/client").$Enums.BookingStatus;
                startAt: Date;
                endAt: Date;
                requestId: string;
            })[];
            addons: ({
                addon: {
                    id: string;
                    isActive: boolean;
                    createdAt: Date;
                    updatedAt: Date;
                    code: string;
                    title: string;
                    description: string | null;
                    requiresDistribution: boolean;
                };
            } & {
                id: string;
                createdAt: Date;
                requestId: string;
                addonId: string;
            })[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            systemKind: import("@prisma/client").$Enums.SystemKind;
            status: import("@prisma/client").$Enums.RequestStatus;
            managerId: string;
            operatorId: string | null;
            orgName: string;
            federalRegNumber: string;
            clientEmail: string;
            installDate: Date;
            systemClassification: import("@prisma/client").$Enums.SystemClassification;
            mainSystemCode: string | null;
            addonSystemCodes: string[];
            comment: string | null;
        };
        main: {
            mainSystemCode: string;
            dinCode: string;
            fileName: string;
        };
        addons: {
            addonSystemCode: string;
            dinCode: string;
            fileName: string;
        }[];
    }>;
    complete(current: AuthUser, id: string): Promise<{
        bookings: ({
            distribution: {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                code: bigint;
                type: import("@prisma/client").$Enums.DistributionType;
                addonGroupId: string | null;
                systemKind: import("@prisma/client").$Enums.SystemKind | null;
                classification: import("@prisma/client").$Enums.SystemClassification | null;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            distributionId: string;
            status: import("@prisma/client").$Enums.BookingStatus;
            startAt: Date;
            endAt: Date;
            requestId: string;
        })[];
        addons: ({
            addon: {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                code: string;
                title: string;
                description: string | null;
                requiresDistribution: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            requestId: string;
            addonId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        systemKind: import("@prisma/client").$Enums.SystemKind;
        status: import("@prisma/client").$Enums.RequestStatus;
        managerId: string;
        operatorId: string | null;
        orgName: string;
        federalRegNumber: string;
        clientEmail: string;
        installDate: Date;
        systemClassification: import("@prisma/client").$Enums.SystemClassification;
        mainSystemCode: string | null;
        addonSystemCodes: string[];
        comment: string | null;
    }>;
    getStatistics(current: AuthUser, params: StatisticsQueryDto): Promise<ManagerStatistics>;
}
