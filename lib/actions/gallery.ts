"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/supabase/auth";
import { deleteUnusedStorageFile } from "@/lib/supabase/storage";
import { galleryItemSchema } from "@/lib/validations/schemas";
import { formatZodErrors, revalidatePublicTags } from "./helpers";
import type { ActionResult, GalleryItem } from "@/types/database";

export async function createGalleryItemAction(
  input: unknown
): Promise<ActionResult<GalleryItem>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = galleryItemSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali data galeri.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("gallery_items")
      .insert(parsed.data)
      .select("*")
      .single<GalleryItem>();

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("gallery");
    revalidatePath("/admin/gallery");

    return { ok: true, message: "Item galeri ditambahkan.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menambah item galeri.",
    };
  }
}

export async function updateGalleryItemAction(
  id: string,
  input: unknown
): Promise<ActionResult<GalleryItem>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = galleryItemSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali data galeri.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data: existing } = await supabase
      .from("gallery_items")
      .select("image_path")
      .eq("id", id)
      .maybeSingle<{ image_path: string }>();

    const { data, error } = await supabase
      .from("gallery_items")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single<GalleryItem>();

    if (error) return { ok: false, message: error.message };

    if (
      existing?.image_path &&
      existing.image_path !== parsed.data.image_path
    ) {
      await deleteUnusedStorageFile(
        supabase,
        "gallery-images",
        existing.image_path
      );
    }

    revalidatePublicTags("gallery");
    revalidatePath("/admin/gallery");

    return { ok: true, message: "Item galeri diperbarui.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui item galeri.",
    };
  }
}

export async function toggleGalleryItemActiveAction(
  id: string,
  isActive: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase
      .from("gallery_items")
      .update({ is_active: isActive })
      .eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("gallery");
    revalidatePath("/admin/gallery");

    return {
      ok: true,
      message: isActive ? "Foto galeri ditampilkan." : "Foto galeri disembunyikan.",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal mengubah status galeri.",
    };
  }
}

export async function deleteGalleryItemAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();

    const { data: existing } = await supabase
      .from("gallery_items")
      .select("image_path")
      .eq("id", id)
      .maybeSingle<{ image_path: string }>();

    const { error } = await supabase.from("gallery_items").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };

    if (existing?.image_path) {
      await deleteUnusedStorageFile(
        supabase,
        "gallery-images",
        existing.image_path
      );
    }

    revalidatePublicTags("gallery");
    revalidatePath("/admin/gallery");

    return { ok: true, message: "Item galeri dihapus." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menghapus item galeri.",
    };
  }
}
