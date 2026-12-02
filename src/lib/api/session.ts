"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { api } from "@/lib/api/client";
import { isUnauthorized, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";

export type Session = components["schemas"]["MeResponse"];

export const sessionQueryKey = ["session"];

// Gets the current user or null if signed out.
export function useSession() {
  return useQuery({
    queryKey: sessionQueryKey,
    queryFn: async (): Promise<Session | null> => {
      try {
        return await unwrap(api.GET("/v1/auth/me"));
      } catch (error) {
        if (isUnauthorized(error)) return null;
        throw error;
      }
    },
  });
}

// Signs out, clears cached data and redirects to the specified URL.
export function useSignOut(redirectTo: string) {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      try {
        await unwrap(api.POST("/v1/auth/logout"));
      } catch (error) {
        // A 401 means the session has already ended, so sign-out is still successful.
        if (!isUnauthorized(error)) throw error;
      }
    },
    onSuccess: () => {
      queryClient.clear();
      router.replace(redirectTo);
    },
  });
}
