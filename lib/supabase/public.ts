import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

/**
 * Cookie-less Supabase client for public RLS-protected read queries inside 'use cache'.
 */
export function createPublicSupabaseClient() {
  const { url, publishableKey, isConfigured } = getSupabaseEnv();
  if (!isConfigured) return null;

  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
