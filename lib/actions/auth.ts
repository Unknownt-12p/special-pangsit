"use server";

import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { ActionResult } from "@/types/database";

export async function loginAdminAction(
  email: string,
  password: string
): Promise<ActionResult> {
  if (!getSupabaseEnv().isConfigured) {
    return {
      ok: false,
      message: "Konfigurasi Supabase (.env.local) belum tersedia.",
    };
  }

  const trimmedEmail = email.trim();
  if (!trimmedEmail || !password) {
    return { ok: false, message: "Email dan password wajib diisi." };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: trimmedEmail,
    password,
  });

  if (error || !data.user) {
    const errMsg = error?.message?.toLowerCase() || "";
    if (errMsg.includes("email not confirmed")) {
      return {
        ok: false,
        message:
          "Email belum dikonfirmasi di Supabase Auth. Buka Authentication → Users dan konfirmasi user ini (atau buat ulang dengan Auto Confirm User).",
      };
    }
    if (errMsg.includes("invalid api key") || errMsg.includes("apikey")) {
      return {
        ok: false,
        message:
          "API Key Supabase tidak valid. Periksa NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di .env.local lalu restart server dev.",
      };
    }
    if (
      error?.name === "AuthRetryableFetchError" ||
      errMsg.includes("fetch failed")
    ) {
      return {
        ok: false,
        message:
          "Gagal terhubung ke Supabase. Periksa NEXT_PUBLIC_SUPABASE_URL di .env.local dan koneksi internet.",
      };
    }
    return { ok: false, message: "Email atau password salah." };
  }

  // Verify admin role in profiles
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .eq("role", "admin")
    .maybeSingle();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      ok: false,
      message: "Akun ini tidak memiliki hak akses admin.",
    };
  }

  return { ok: true, message: "Login berhasil." };
}

export async function logoutAdminAction() {
  if (getSupabaseEnv().isConfigured) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
