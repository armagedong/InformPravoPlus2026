import { SystemClassification, SystemKind } from '@prisma/client';
export declare class CreateRequestDto {
    orgName: string;
    federalRegNumber: string;
    clientEmail: string;
    installDate: string;
    systemKind: SystemKind;
    systemClassification: SystemClassification;
    mainSystemCode?: string;
    addonSystemCodes?: string[];
    comment?: string;
    addonIds?: string[];
}
