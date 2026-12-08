"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";

export function createClient() {
  const { url, publishableKey, isConfigured } = getSupabaseEnv();

  if (!isConfigured) {
    throw new Error(
      "Supabase environment variables belum dikonfigurasi (.env.local)."
    );
  }

  return createBrowserClient(url, publishableKey);
}
