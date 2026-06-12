import { RequestStatus } from '@prisma/client';
import type { AuthUser } from '../auth/types';
import { RequestsService } from './requests.service';
import { CreateRequestDto } from './dto/create-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import { AssignRequestDto } from './dto/assign-request.dto';
import { AssignBySystemsDto } from './dto/assign-by-systems.dto';
import { StatisticsQueryDto } from './dto/statistics-query.dto';
export declare class RequestsController {
    private readonly requests;
    constructor(requests: RequestsService);
    inbox(): Promise<({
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
    create(user: AuthUser, dto: CreateRequestDto): Promise<{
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
    findAll(user: AuthUser, status?: RequestStatus, from?: string, to?: string): Promise<({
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
    statistics(user: AuthUser, query: StatisticsQueryDto): Promise<import("./statistics.types").ManagerStatistics>;
    findOne(user: AuthUser, id: string): Promise<{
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
    update(user: AuthUser, id: string, dto: UpdateRequestDto): Promise<{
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
    assign(user: AuthUser, id: string, dto: AssignRequestDto): Promise<{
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
    assignBySystems(user: AuthUser, id: string, dto: AssignBySystemsDto): Promise<{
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
    complete(user: AuthUser, id: string): Promise<{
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
}
