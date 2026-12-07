'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiFetch, serverApiFetch } from '@/lib/api';
import {
  LoginResponse,
  RegisterResponse,
  AuthError,
  AUTH_COOKIE_NAME,
  cookieOptions,
} from '@/types/auth';

/**
 * Server Action: Login user.
 * Calls the Laravel API and writes the JWT directly into an httpOnly cookie.
 * The token never reaches client-side JavaScript.
 */
export async function loginUser(formData: FormData): Promise<{
  success: boolean;
  error?: string;
}> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const rememberMe = formData.get('rememberMe') === 'on';

  if (!email || !password) {
    return { success: false, error: 'Email y contraseña son obligatorios' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: 'Formato de email inválido' };
  }

  try {
    const response = await apiFetch<LoginResponse>('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      skipAuth: true,
    });

    const token = response.access_token;
    if (!token) {
      return { success: false, error: 'La API no devolvió un token de acceso.' };
    }

    const cookieStore = await cookies();
    cookieStore.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      maxAge: rememberMe ? 60 * 60 * 24 * 30 : cookieOptions.maxAge,
    });

    return { success: true };
  } catch (error) {
    const authError = error as AuthError & { data?: Record<string, unknown> };
    const data = authError.data;
    const apiMessage =
      typeof data?.error === 'string'
        ? data.error
        : typeof data?.message === 'string'
          ? data.message
          : undefined;
    return {
      success: false,
      error: apiMessage || authError.message || 'Credenciales inválidas. Verifica tu email y contraseña.',
    };
  }
}

/**
 * Server Action: Register user.
 * Sends `name` (Laravel validation field) and writes the returned JWT into an
 * httpOnly cookie on the server.
 */
export async function registerUser(formData: FormData): Promise<{
  success: boolean;
  error?: string;
}> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const confirmPassword = formData.get('confirmPassword') as string;
  const name = formData.get('name') as string;

  const errors: string[] = [];

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Email inválido');
  }

  if (!password || password.length < 8) {
    errors.push('La contraseña debe tener al menos 8 caracteres');
  }

  if (password !== confirmPassword) {
    errors.push('Las contraseñas no coinciden');
  }

  if (!name || name.trim().length < 2) {
    errors.push('El nombre debe tener al menos 2 caracteres');
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join('. ') };
  }

  try {
    const response = await apiFetch<RegisterResponse>('/register', {
      method: 'POST',
      body: JSON.stringify({
        name: name.trim(),
        email,
        password,
      }),
      skipAuth: true,
    });

    const token = response.token;
    if (!token) {
      return { success: false, error: 'La API no devolvió un token de acceso.' };
    }

    const cookieStore = await cookies();
    cookieStore.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      maxAge: cookieOptions.maxAge,
    });

    return { success: true };
  } catch (error) {
    const authError = error as AuthError & { data?: Record<string, unknown> };
    const data = authError.data;
    const validationErrors = data?.errores;
    const apiMessage =
      validationErrors && typeof validationErrors === 'object'
        ? Object.values(validationErrors as Record<string, unknown>)
            .flat()
            .join('. ')
        : typeof data?.message === 'string'
          ? data.message
          : undefined;
    return {
      success: false,
      error: apiMessage || authError.message || 'Error al crear la cuenta. Inténtalo de nuevo.',
    };
  }
}

/**
 * Server Action: Logout user.
 * Clears the authentication cookie.
 */
export async function logoutUser(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
  redirect('/');
}

/**
 * Server Action: Get current user profile.
 * Uses the server-side httpOnly cookie for authentication.
 */
export async function getCurrentUser(): Promise<{ user: import('@/types/auth').User | null; error?: string }> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!accessToken) {
    return { user: null };
  }

  try {
    const response = await serverApiFetch<{ usuario: import('@/types/auth').User }>('/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    return { user: response.usuario ?? null };
  } catch {
    const cookieStore = await cookies();
    cookieStore.delete(AUTH_COOKIE_NAME);
    return { user: null, error: 'No autenticado' };
  }
}

/**
 * Server Action: Request password reset.
 * The Laravel endpoint is public (outside auth:api).
 */
export async function requestPasswordReset(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const email = formData.get('email') as string;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: 'Email inválido' };
  }

  try {
    await apiFetch('/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
      skipAuth: true,
    });

    return { success: true };
  } catch (error) {
    const authError = error as AuthError;
    return {
      success: false,
      error: authError.message || 'Error al solicitar restablecimiento',
    };
  }
}

/**
 * Server Action: Reset password with token.
 * The Laravel endpoint is public (outside auth:api).
 */
export async function resetPassword(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const token = formData.get('token') as string;
  const password = formData.get('password') as string;
  const confirmPassword = formData.get('confirmPassword') as string;

  if (!token) {
    return { success: false, error: 'Token inválido' };
  }

  if (!password || password.length < 8) {
    return { success: false, error: 'La contraseña debe tener al menos 8 caracteres' };
  }

  if (password !== confirmPassword) {
    return { success: false, error: 'Las contraseñas no coinciden' };
  }

  try {
    await apiFetch('/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password, password_confirmation: confirmPassword }),
      skipAuth: true,
    });

    return { success: true };
  } catch (error) {
    const authError = error as AuthError;
    return {
      success: false,
      error: authError.message || 'Error al restablecer contraseña',
    };
  }
}
