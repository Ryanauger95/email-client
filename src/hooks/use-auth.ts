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
  type UseQueryResult,
  type UseMutationResult,
} from "@tanstack/react-query";
import type { User, Session, LoginCredentials, RegisterData } from "@/types/auth";

// TODO: Integrate with NextAuth or custom JWT session handling
// TODO: Add redirect logic after login/logout
// TODO: Add token refresh mechanism

const AUTH_QUERY_KEY = "auth";
const SESSION_QUERY_KEY = "session";

/**
 * Return type for the useAuth hook.
 */
interface UseAuthReturn {
  /** The currently authenticated user, or null */
  user: User | null;
  /** Whether the auth state is loading */
  isLoading: boolean;
  /** Log in with email and password */
  login: UseMutationResult<User, Error, LoginCredentials>;
  /** Log out the current user */
  logout: UseMutationResult<void, Error, void>;
  /** Register a new user */
  register: UseMutationResult<User, Error, RegisterData>;
}

/**
 * Primary authentication hook. Provides the current user state
 * and mutation functions for login, logout, and registration.
 */
export function useAuth(): UseAuthReturn {
  const queryClient = useQueryClient();

  const userQuery = useQuery({
    queryKey: [AUTH_QUERY_KEY, "user"],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/auth/session
      const res = await fetch("/api/auth/session");
      if (!res.ok) return null;
      const data = await res.json();
      return (data.user as User) ?? null;
    },
    retry: false,
  });

  const login = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      // TODO: Implement API call — POST /api/auth/login
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      if (!res.ok) throw new Error("Invalid credentials");
      return res.json() as Promise<User>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [AUTH_QUERY_KEY] });
    },
  });

  const logout = useMutation({
    mutationFn: async () => {
      // TODO: Implement API call — POST /api/auth/logout
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error("Failed to log out");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [AUTH_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [SESSION_QUERY_KEY] });
    },
  });

  const register = useMutation({
    mutationFn: async (data: RegisterData) => {
      // TODO: Implement API call — POST /api/auth/register
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Registration failed");
      return res.json() as Promise<User>;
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

/**
 * Check whether the user has an active session.
 * Useful for route guards and conditional rendering.
 */
export function useSession(): UseQueryResult<Session | null> {
  return useQuery({
    queryKey: [SESSION_QUERY_KEY],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/auth/session
      const res = await fetch("/api/auth/session");
      if (!res.ok) return null;
      const data = await res.json();
      return (data.session as Session) ?? null;
    },
    retry: false,
  });
}
