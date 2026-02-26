/**
 * Authentication-related TypeScript types
 *
 * Types for users, sessions, login/register flows,
 * and authentication state management.
 */

// TODO: Extend User with role/permissions if multi-tenant support is added

/**
 * A registered user of the application.
 */
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * An active user session.
 */
export interface Session {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
}

/**
 * Credentials submitted during login.
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Data submitted during registration.
 */
export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

/**
 * Client-side authentication state.
 */
export interface AuthState {
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
