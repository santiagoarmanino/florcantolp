import { redirect } from 'next/navigation';
import { createClient } from './server';
import type { Tables } from './database.types';

export type UserRole = 'admin' | 'assistant' | 'teacher' | 'student';

export interface CurrentActor {
  userId: string;
  email: string | null;
  profile: Tables<'profiles'>;
  role: UserRole;
  isStaff: boolean;
  isAdmin: boolean;
  teacher: Tables<'teachers'> | null;
  student: Tables<'students'> | null;
}

export async function getCurrentActor(): Promise<CurrentActor | null> {
  const supabase = await createClient();
  const { data: claimsData, error } = await supabase.auth.getClaims();

  if (error || !claimsData?.claims?.sub) {
    return null;
  }

  const userId = claimsData.claims.sub;
  const email = (claimsData.claims.email as string | undefined) ?? null;

  const [{ data: profile }, { data: teacher }, { data: student }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('teachers').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('students').select('*').eq('user_id', userId).maybeSingle(),
  ]);

  if (!profile) {
    return null;
  }

  const role = profile.role as UserRole;

  return {
    userId,
    email,
    profile,
    role,
    isStaff: role === 'admin' || role === 'assistant',
    isAdmin: role === 'admin',
    teacher: teacher ?? null,
    student: student ?? null,
  };
}

export async function requireActor(allowedRoles?: UserRole[]): Promise<CurrentActor> {
  const actor = await getCurrentActor();
  if (!actor) {
    redirect('/login');
  }
  if (allowedRoles && !allowedRoles.includes(actor.role)) {
    redirect('/panel');
  }
  return actor;
}
