import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false, // Explicit error handling on failure per requirements
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});
