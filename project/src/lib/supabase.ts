import { createClient } from "@supabase/supabase-js";

const nodeProcessEnv = typeof globalThis !== 'undefined' ? (globalThis as any).process?.env : undefined;
const env = (typeof import.meta !== "undefined" && import.meta.env) || nodeProcessEnv || {};
let rawUrl = env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Auto-fix common mistakes:
// 1. User pasted only the project ref (e.g. "xrkexzeknmibwibruoge")
// 2. User pasted it without https:// but with .supabase.co already
if (rawUrl && !rawUrl.startsWith("http")) {
  if (rawUrl.includes(".supabase.co")) {
    rawUrl = `https://${rawUrl}`;
  } else {
    rawUrl = `https://${rawUrl}.supabase.co`;
  }
}

export const supabaseConfigured =
  !!rawUrl &&
  !!supabaseAnonKey &&
  rawUrl !== "https://your-project.supabase.co" &&
  supabaseAnonKey !== "your-anon-key";

export const supabaseUrl = rawUrl ?? "";

export const supabase = createClient(
  supabaseConfigured ? supabaseUrl : "https://placeholder.supabase.co",
  supabaseConfigured ? supabaseAnonKey! : "placeholder-key",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
