import { DistributionType } from '@prisma/client';
export declare class BulkCreateDistributionsDto {
    fromCode: string;
    toCode: string;
    type: DistributionType;
    isActive: boolean;
}
