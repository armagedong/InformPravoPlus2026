import { DistributionType } from '@prisma/client';
export declare class CreateDistributionDto {
    code: string;
    type: DistributionType;
    isActive?: boolean;
}
