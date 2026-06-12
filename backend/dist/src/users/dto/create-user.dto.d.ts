import { UserRole } from '@prisma/client';
export declare class CreateUserDto {
    email: string;
    fullName: string;
    role: UserRole;
    password: string;
}
