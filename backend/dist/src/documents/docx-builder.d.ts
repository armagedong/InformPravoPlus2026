export type RequestDocxData = {
    companyName: string;
    statusText: string;
    orgName: string;
    federalRegNumber: string;
    clientEmail: string;
    installDate: string;
    systemText: string;
    mainSystemCode?: string | null;
    addonSystemCodes?: string[];
    managerText: string;
    operatorText: string;
    comment: string;
    dinLines: string[];
    addonTitles: string[];
};
export declare function buildRequestDocxBuffer(data: RequestDocxData): Buffer;
