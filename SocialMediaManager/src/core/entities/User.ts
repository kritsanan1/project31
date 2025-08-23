import { UserRole } from '@/shared/types';

export class UserEntity {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly tenantId: string,
    public readonly role: UserRole,
    public readonly avatar?: string,
    public readonly createdAt: string = new Date().toISOString(),
    public readonly updatedAt: string = new Date().toISOString()
  ) {}

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get initials(): string {
    return `${this.firstName.charAt(0)}${this.lastName.charAt(0)}`.toUpperCase();
  }

  hasPermission(requiredRole: UserRole): boolean {
    const roleHierarchy = {
      [UserRole.VIEWER]: 0,
      [UserRole.EDITOR]: 1,
      [UserRole.MANAGER]: 2,
      [UserRole.ADMIN]: 3
    };

    return roleHierarchy[this.role] >= roleHierarchy[requiredRole];
  }

  canManageUsers(): boolean {
    return this.hasPermission(UserRole.ADMIN);
  }

  canEditContent(): boolean {
    return this.hasPermission(UserRole.EDITOR);
  }

  canViewAnalytics(): boolean {
    return this.hasPermission(UserRole.MANAGER);
  }

  toJSON() {
    return {
      id: this.id,
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      tenantId: this.tenantId,
      role: this.role,
      avatar: this.avatar,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}