import { UserEntity } from '../entities/User';
import { AppError } from '@/shared/types';

export interface AuthRepository {
  signIn(email: string, password: string): Promise<{ user: UserEntity; token: string }>;
  signUp(email: string, password: string, firstName: string, lastName: string): Promise<{ user: UserEntity; token: string }>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<UserEntity | null>;
  refreshToken(): Promise<string>;
  resetPassword(email: string): Promise<void>;
}

export class AuthUseCase {
  constructor(private authRepository: AuthRepository) {}

  async signIn(email: string, password: string): Promise<{ user: UserEntity; token: string }> {
    if (!email || !password) {
      throw new AppError({
        code: 'INVALID_CREDENTIALS',
        message: 'Email and password are required'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new AppError({
        code: 'INVALID_EMAIL',
        message: 'Please enter a valid email address'
      });
    }

    try {
      return await this.authRepository.signIn(email, password);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'SIGN_IN_FAILED',
        message: 'Failed to sign in. Please check your credentials and try again.'
      });
    }
  }

  async signUp(
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ): Promise<{ user: UserEntity; token: string }> {
    if (!email || !password || !firstName || !lastName) {
      throw new AppError({
        code: 'MISSING_FIELDS',
        message: 'All fields are required'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new AppError({
        code: 'INVALID_EMAIL',
        message: 'Please enter a valid email address'
      });
    }

    if (password.length < 8) {
      throw new AppError({
        code: 'WEAK_PASSWORD',
        message: 'Password must be at least 8 characters long'
      });
    }

    try {
      return await this.authRepository.signUp(email, password, firstName, lastName);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'SIGN_UP_FAILED',
        message: 'Failed to create account. Please try again.'
      });
    }
  }

  async signOut(): Promise<void> {
    try {
      await this.authRepository.signOut();
    } catch (error) {
      throw new AppError({
        code: 'SIGN_OUT_FAILED',
        message: 'Failed to sign out. Please try again.'
      });
    }
  }

  async getCurrentUser(): Promise<UserEntity | null> {
    try {
      return await this.authRepository.getCurrentUser();
    } catch (error) {
      return null;
    }
  }

  async refreshToken(): Promise<string> {
    try {
      return await this.authRepository.refreshToken();
    } catch (error) {
      throw new AppError({
        code: 'TOKEN_REFRESH_FAILED',
        message: 'Failed to refresh authentication token'
      });
    }
  }

  async resetPassword(email: string): Promise<void> {
    if (!email) {
      throw new AppError({
        code: 'MISSING_EMAIL',
        message: 'Email is required'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new AppError({
        code: 'INVALID_EMAIL',
        message: 'Please enter a valid email address'
      });
    }

    try {
      await this.authRepository.resetPassword(email);
    } catch (error) {
      throw new AppError({
        code: 'PASSWORD_RESET_FAILED',
        message: 'Failed to send password reset email. Please try again.'
      });
    }
  }
}