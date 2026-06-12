import { UserRole } from '@prisma/client';
export type AuthUser = {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
};
export type JwtPayload = {
    sub: string;
    email: string;
    fullName: string;
    role: UserRole;
};
