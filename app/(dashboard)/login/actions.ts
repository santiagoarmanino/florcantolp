'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type AuthActionState = {
  error?: string;
  success?: string;
};

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const nextPath = String(formData.get('next') ?? '/panel');

  if (!email || !password) {
    return { error: 'Ingresá tu email y contraseña.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.message.toLowerCase().includes('email not confirmed')) {
      return { error: 'Tu email todavía no fue confirmado. Revisá tu bandeja de entrada.' };
    }
    return { error: 'Email o contraseña incorrectos.' };
  }

  revalidatePath('/panel', 'layout');
  const safeNext = nextPath.startsWith('/panel') ? nextPath : '/panel';
  redirect(safeNext);
}

export async function signupAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const fullName = String(formData.get('full_name') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (!fullName || !email || password.length < 6) {
    return { error: 'Completá nombre, email y una contraseña de al menos 6 caracteres.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone,
      },
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes('already registered')) {
      return { error: 'Ese email ya está registrado. Probá iniciar sesión.' };
    }
    return { error: error.message };
  }

  if (data.session) {
    revalidatePath('/panel', 'layout');
    redirect('/panel');
  }

  return {
    success:
      '¡Cuenta creada! Revisá tu casilla de correo para confirmar tu email y luego iniciá sesión.',
  };
}
