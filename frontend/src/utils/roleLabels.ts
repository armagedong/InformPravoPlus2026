import type { UserRole } from '../api/types';

export function roleLabel(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return 'Администратор';
    case 'MANAGER':
      return 'Менеджер';
    case 'OPERATOR':
      return 'Оператор';
    default:
      return role;
  }
}
