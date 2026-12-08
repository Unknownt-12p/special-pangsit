"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/supabase/auth";
import { deleteUnusedStorageFile } from "@/lib/supabase/storage";
import { siteSettingsSchema } from "@/lib/validations/schemas";
import { formatZodErrors, revalidatePublicTags } from "./helpers";
import type { ActionResult, SiteSettings } from "@/types/database";

export async function updateSiteSettingsAction(
  input: unknown
): Promise<ActionResult<SiteSettings>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = siteSettingsSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali pengaturan website.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data: existing } = await supabase
      .from("site_settings")
      .select("id, logo_path, hero_image_path, og_image_path")
      .eq("singleton", true)
      .maybeSingle<{
        id: string;
        logo_path: string | null;
        hero_image_path: string | null;
        og_image_path: string | null;
      }>();

    let saved: SiteSettings;

    if (existing) {
      const { data, error } = await supabase
        .from("site_settings")
        .update(parsed.data)
        .eq("id", existing.id)
        .select("*")
        .single<SiteSettings>();

      if (error) return { ok: false, message: error.message };
      saved = data;

      const pathsToCheck = [
        existing.logo_path !== parsed.data.logo_path ? existing.logo_path : null,
        existing.hero_image_path !== parsed.data.hero_image_path
          ? existing.hero_image_path
          : null,
        existing.og_image_path !== parsed.data.og_image_path
          ? existing.og_image_path
          : null,
      ];

      for (const oldPath of pathsToCheck) {
        if (oldPath) {
          await deleteUnusedStorageFile(supabase, "site-assets", oldPath);
        }
      }
    } else {
      const { data, error } = await supabase
        .from("site_settings")
        .insert({ ...parsed.data, singleton: true })
        .select("*")
        .single<SiteSettings>();

      if (error) return { ok: false, message: error.message };
      saved = data;
    }

    revalidatePublicTags("site-settings");
    revalidatePath("/admin/settings");
    revalidatePath("/admin");

    return { ok: true, message: "Pengaturan website berhasil disimpan.", data: saved };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menyimpan pengaturan.",
    };
  }
}
