/**
 * Authentication Types
 * Shapes returned by the Laravel 12 AuthController (JWT).
 */

export interface User {
  id: string | number;
  name: string;
  email: string;
  email_verified_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  usuario: User;
}

export interface RegisterResponse {
  mensaje: string;
  token: string;
  tipo: 'Bearer';
  usuario: User;
}

export interface AuthError {
  message: string;
  code?: string;
  field?: string;
  statusCode: number;
  data?: {
    error?: string;
    message?: string;
    errores?: Record<string, string[]>;
  };
}

// Cookie name — the JWT lives only in this httpOnly cookie.
export const AUTH_COOKIE_NAME = 'auth_token';

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 7, // 7 days
};
