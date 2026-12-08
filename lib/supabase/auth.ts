import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "./server";
import { getSupabaseEnv } from "./env";
import type { Profile } from "@/types/database";

export async function getCurrentAdmin() {
  if (!getSupabaseEnv().isConfigured) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .eq("role", "admin")
    .maybeSingle<Profile>();

  if (profileError || !profile) {
    return null;
  }

  return { user, profile, supabase };
}

export async function requireAdminPage() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

export async function requireAdminAction() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new Error("Sesi admin tidak valid atau Anda tidak memiliki akses.");
  }
  return admin;
}
