import type { Response } from 'express';
import type { AuthUser } from '../auth/types';
import { DocumentsService } from './documents.service';
export declare class DocumentsController {
    private readonly docs;
    constructor(docs: DocumentsService);
    download(user: AuthUser, id: string, res: Response): Promise<void>;
}
