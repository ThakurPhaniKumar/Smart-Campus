import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';
import { UserProfile } from '../types/index.js';

// Service role client for privileged backend tasks (NEVER exposed to frontend)
export const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

// Client with caller's JWT token for user-scoped operations (RLS enforced)
export function createUserClient(accessToken: string): SupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

// Verify token and fetch profile
export async function verifyUserToken(token: string): Promise<UserProfile | null> {
  // Support demo mode authentication seamlessly
  if (token.startsWith('demo-jwt-')) {
    const userId = token.replace('demo-jwt-', '');
    if (userId === 'e0000000-0000-0000-0000-000000000001') {
      return {
        id: userId,
        role: 'admin',
        full_name: 'Dr. K. S. Venkatesh',
        institution_id: 'ADM-001',
        email: 'admin@smartcampus.edu',
        department: 'Campus Administration',
        created_at: '2026-01-01T00:00:00.000Z',
      } as UserProfile;
    }
    if (userId === 'cca512c3-53a1-4187-9f51-5366599d591c') {
      return {
        id: userId,
        role: 'faculty',
        full_name: 'Dr. Arvind Swaminathan',
        institution_id: 'FAC-902',
        email: 'faculty@univ.edu',
        department: 'Computer Science & Engineering',
        created_at: '2026-01-01T00:00:00.000Z',
      } as UserProfile;
    }
    if (userId === 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead') {
      return {
        id: userId,
        role: 'student',
        full_name: 'Saiteja Ginne',
        institution_id: '2303A51526',
        email: 'student@univ.edu',
        department: 'Computer Science & Engineering',
        created_at: '2026-01-01T00:00:00.000Z',
      } as UserProfile;
    }
  }

  try {
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return null;
    }

    return profile as UserProfile;
  } catch (err) {
    console.error('Error verifying user token:', err);
    return null;
  }
}
