export type UserRole = 'ADMIN' | 'MANAGER' | 'OPERATOR';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export type RequestStatus =
  | 'NEW'
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'DONE'
  | 'CANCELLED';

export type SystemKind =
  | 'BUHGALTER'
  | 'YURIST'
  | 'BUDGET'
  | 'UNIVERSAL'
  | 'ZDRAVOHRANENIE';

export type SystemClassification = 'OPTIMAL' | 'BAZOVYJ' | 'PROF_OPTIMAL';

export interface RequestItem {
  id: string;
  orgName: string;
  federalRegNumber: string;
  clientEmail: string;
  installDate: string;
  systemKind: SystemKind;
  systemClassification: SystemClassification;
  status: RequestStatus;
}

export type DistributionType = 'MAIN' | 'ADDON';

export interface Distribution {
  id: string;
  code: string; // DIN (BigInt на бэкенде)
  type: DistributionType;
  systemKind?: SystemKind | null;
  classification?: SystemClassification | null;
  isActive?: boolean;
}

export interface OccupiedBooking {
  id: string;
  distribution: Distribution;
  endAt: string;
  request: {
    id: string;
    orgName: string;
    installDate: string;
    systemKind: SystemKind;
    systemClassification: SystemClassification;
  };
}

export interface DistributionStatusRow {
  distribution: Distribution;
  booking: (OccupiedBooking & { startAt: string }) | null;
}

export interface Addon {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  requiresDistribution: boolean;
  isActive: boolean;
}

export interface MainSystem {
  id: string;
  code: string;
  title: string;
  isActive: boolean;
  systemKind?: SystemKind | null;
  classification?: SystemClassification | null;
}

export interface AddonGroup {
  id: string;
  code: string;
  title: string;
}

export interface AddonSystem {
  id: string;
  code: string;
  title: string;
  groupId: string;
  isActive: boolean;
}

export interface ChatMessage {
  id: string;
  text: string;
  createdAt: string;
  author: Pick<AuthUser, 'id' | 'fullName' | 'role'>;
}

