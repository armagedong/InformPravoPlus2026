import { type Request } from '@prisma/client';
import type { ManagerStatistics } from './statistics.types';
type RequestRow = Request & {
    mainSystem?: {
        code: string;
        title: string;
    } | null;
};
export declare function buildManagerStatistics(requests: RequestRow[], period: {
    from: Date;
    to: Date;
}): ManagerStatistics;
export {};
