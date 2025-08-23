import { AuthRepository } from '@/core/usecases/AuthUseCase';
import { UserEntity } from '@/core/entities/User';
import SupabaseService from '@/data/services/SupabaseService';

export class AuthRepositoryImpl implements AuthRepository {
  private supabaseService: SupabaseService;

  constructor() {
    this.supabaseService = SupabaseService.getInstance();
  }

  async signIn(email: string, password: string): Promise<{ user: UserEntity; token: string }> {
    return await this.supabaseService.signIn(email, password);
  }

  async signUp(
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ): Promise<{ user: UserEntity; token: string }> {
    return await this.supabaseService.signUp(email, password, firstName, lastName);
  }

  async signOut(): Promise<void> {
    await this.supabaseService.signOut();
  }

  async getCurrentUser(): Promise<UserEntity | null> {
    return await this.supabaseService.getCurrentUser();
  }

  async refreshToken(): Promise<string> {
    return await this.supabaseService.refreshToken();
  }

  async resetPassword(email: string): Promise<void> {
    await this.supabaseService.resetPassword(email);
  }
}