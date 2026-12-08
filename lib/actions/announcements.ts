"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/supabase/auth";
import { announcementSchema } from "@/lib/validations/schemas";
import { formatZodErrors, revalidatePublicTags } from "./helpers";
import type { ActionResult, Announcement } from "@/types/database";

export async function createAnnouncementAction(
  input: unknown
): Promise<ActionResult<Announcement>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = announcementSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali pesan ticker.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("announcements")
      .insert(parsed.data)
      .select("*")
      .single<Announcement>();

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("announcements");
    revalidatePath("/admin/announcements");

    return { ok: true, message: "Ticker berhasil ditambahkan.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menambah ticker.",
    };
  }
}

export async function updateAnnouncementAction(
  id: string,
  input: unknown
): Promise<ActionResult<Announcement>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = announcementSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali pesan ticker.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("announcements")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single<Announcement>();

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("announcements");
    revalidatePath("/admin/announcements");

    return { ok: true, message: "Ticker berhasil diperbarui.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui ticker.",
    };
  }
}

export async function toggleAnnouncementActiveAction(
  id: string,
  isActive: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase
      .from("announcements")
      .update({ is_active: isActive })
      .eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("announcements");
    revalidatePath("/admin/announcements");

    return {
      ok: true,
      message: isActive ? "Ticker diaktifkan." : "Ticker dinonaktifkan.",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal mengubah status ticker.",
    };
  }
}

export async function deleteAnnouncementAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase
      .from("announcements")
      .delete()
      .eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("announcements");
    revalidatePath("/admin/announcements");

    return { ok: true, message: "Ticker berhasil dihapus." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menghapus ticker.",
    };
  }
}
