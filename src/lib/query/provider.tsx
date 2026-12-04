"use client";

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { ApiError, isUnauthorized } from "@/lib/api/errors";
import { sessionQueryKey } from "@/lib/api/session";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => {
    // 401 means the session has ended, mark the user as signed out.
    const onError = (error: Error) => {
      if (isUnauthorized(error)) {
        queryClient.setQueryData(sessionQueryKey, null);
      }
    };
    const queryClient: QueryClient = new QueryClient({
      queryCache: new QueryCache({ onError }),
      mutationCache: new MutationCache({ onError }),
      defaultOptions: {
        queries: {
          staleTime: 30_000,
          // Retry once for network and server errors, but not 4xx responses.
          retry: (failures, error) =>
            failures < 1 && !(error instanceof ApiError && error.status < 500),
        },
      },
    });
    return queryClient;
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
