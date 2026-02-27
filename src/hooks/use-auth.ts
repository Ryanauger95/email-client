/**
 * Authentication Hooks
 *
 * Custom hooks for user authentication, session management,
 * login, logout, and registration flows.
 */

"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";
import type { User, LoginCredentials, RegisterData } from "@/types/auth";

const AUTH_QUERY_KEY = "auth";

interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  login: UseMutationResult<User, Error, LoginCredentials>;
  logout: UseMutationResult<void, Error, void>;
  register: UseMutationResult<User, Error, RegisterData>;
}

export function useAuth(): UseAuthReturn {
  const queryClient = useQueryClient();

  const userQuery = useQuery({
    queryKey: [AUTH_QUERY_KEY, "user"],
    queryFn: async () => {
      const res = await fetch("/api/auth/session");
      if (!res.ok) return null;
      const data = await res.json();
      return (data.user as User) ?? null;
    },
    retry: false,
  });

  const login = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message || "Invalid credentials");
      }
      const data = await res.json();
      return data.user as User;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [AUTH_QUERY_KEY] });
    },
  });

  const logout = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error("Failed to log out");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [AUTH_QUERY_KEY] });
    },
  });

  const register = useMutation({
    mutationFn: async (data: RegisterData) => {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error?.message || "Registration failed");
      }
      const responseData = await res.json();
      return responseData.user as User;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [AUTH_QUERY_KEY] });
    },
  });

  return {
    user: userQuery.data ?? null,
    isLoading: userQuery.isLoading,
    login,
    logout,
    register,
  };
}
