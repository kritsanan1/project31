import React, { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppError } from '@/shared/types';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount: number, error: unknown) => {
        // Don't retry on authentication errors
        if (error instanceof AppError && error.code.includes('AUTH')) {
          return false;
        }
        // Retry up to 3 times for other errors
        return failureCount < 3;
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: (failureCount: number, error: unknown) => {
        // Don't retry mutations on client errors
        if (error instanceof AppError && error.code.includes('VALIDATION')) {
          return false;
        }
        // Retry once for network errors
        return failureCount < 1;
      },
      onError: (error: unknown) => {
        console.error('Mutation error:', error);
        // You can add global error handling here
        // For example, show a toast notification
      },
    },
  },
});

interface QueryProviderProps {
  children: ReactNode;
}

export const QueryProvider: React.FC<QueryProviderProps> = ({ children }) => {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

export { queryClient };