import { SystemClassification, SystemKind } from '@prisma/client';
export declare class CreateRequestDto {
    orgName: string;
    federalRegNumber: string;
    clientEmail: string;
    installDate: string;
    mainSystemCode: string;
    systemKind?: SystemKind;
    systemClassification?: SystemClassification;
    addonSystemCodes?: string[];
    comment?: string;
    addonIds?: string[];
}
