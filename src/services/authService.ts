/**
 * Auth service stub — the backend is fully public/stateless.
 * No authentication endpoints exist. This file is kept for
 * architectural completeness and always returns "unavailable".
 */

export type AuthState = 'unavailable';

export interface AuthStatus {
  available: false;
  reason: string;
}

export const AUTH_STATUS: AuthStatus = {
  available: false,
  reason: 'Authentication is not required for this service',
};

export async function getAuthState(): Promise<AuthStatus> {
  return AUTH_STATUS;
}

export async function login(_email: string, _password: string): Promise<never> {
  throw new Error('Authentication is not available');
}

export async function logout(): Promise<void> {
  // no-op
}

export async function register(_email: string, _password: string): Promise<never> {
  throw new Error('Authentication is not available');
}
