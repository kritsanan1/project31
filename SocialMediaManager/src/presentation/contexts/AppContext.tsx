import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { UserEntity } from '@/core/entities/User';
import { Tenant, AppError } from '@/shared/types';
import { AuthUseCase } from '@/core/usecases/AuthUseCase';
import { AuthRepositoryImpl } from '@/data/repositories/AuthRepository';

// State interface
interface AppState {
  user: UserEntity | null;
  tenant: Tenant | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: AppError | null;
  theme: 'light' | 'dark' | 'system';
}

// Action types
type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: UserEntity | null }
  | { type: 'SET_TENANT'; payload: Tenant | null }
  | { type: 'SET_ERROR'; payload: AppError | null }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' | 'system' }
  | { type: 'SIGN_OUT' };

// Initial state
const initialState: AppState = {
  user: null,
  tenant: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
  theme: 'system'
};

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
        isLoading: false,
        error: null
      };
    
    case 'SET_TENANT':
      return { ...state, tenant: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    
    case 'SIGN_OUT':
      return {
        ...initialState,
        isLoading: false,
        theme: state.theme
      };
    
    default:
      return state;
  }
};

// Context interface
interface AppContextType {
  state: AppState;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  clearError: () => void;
}

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  
  // Initialize use cases
  const authRepository = new AuthRepositoryImpl();
  const authUseCase = new AuthUseCase(authRepository);

  // Check for existing session on app start
  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const user = await authUseCase.getCurrentUser();
      dispatch({ type: 'SET_USER', payload: user });
    } catch (error) {
      console.error('Auth state check failed:', error);
      dispatch({ type: 'SET_USER', payload: null });
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const { user } = await authUseCase.signIn(email, password);
      dispatch({ type: 'SET_USER', payload: user });
    } catch (error) {
      const appError = error instanceof AppError ? error : new AppError({
        code: 'SIGN_IN_FAILED',
        message: 'Failed to sign in'
      });
      dispatch({ type: 'SET_ERROR', payload: appError });
      throw appError;
    }
  };

  const signUp = async (email: string, password: string, firstName: string, lastName: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const { user } = await authUseCase.signUp(email, password, firstName, lastName);
      dispatch({ type: 'SET_USER', payload: user });
    } catch (error) {
      const appError = error instanceof AppError ? error : new AppError({
        code: 'SIGN_UP_FAILED',
        message: 'Failed to create account'
      });
      dispatch({ type: 'SET_ERROR', payload: appError });
      throw appError;
    }
  };

  const signOut = async () => {
    try {
      await authUseCase.signOut();
      dispatch({ type: 'SIGN_OUT' });
    } catch (error) {
      const appError = error instanceof AppError ? error : new AppError({
        code: 'SIGN_OUT_FAILED',
        message: 'Failed to sign out'
      });
      dispatch({ type: 'SET_ERROR', payload: appError });
      throw appError;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      await authUseCase.resetPassword(email);
    } catch (error) {
      const appError = error instanceof AppError ? error : new AppError({
        code: 'PASSWORD_RESET_FAILED',
        message: 'Failed to send password reset email'
      });
      dispatch({ type: 'SET_ERROR', payload: appError });
      throw appError;
    }
  };

  const setTheme = (theme: 'light' | 'dark' | 'system') => {
    dispatch({ type: 'SET_THEME', payload: theme });
  };

  const clearError = () => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  const contextValue: AppContextType = {
    state,
    signIn,
    signUp,
    signOut,
    resetPassword,
    setTheme,
    clearError
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Hook to use the context
export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
  };
  
  export default AppContext;