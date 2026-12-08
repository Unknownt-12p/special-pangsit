"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/supabase/auth";
import { deleteUnusedStorageFile } from "@/lib/supabase/storage";
import { promotionSchema } from "@/lib/validations/schemas";
import { formatZodErrors, revalidatePublicTags } from "./helpers";
import type { ActionResult, Promotion } from "@/types/database";

function normalizePromotionPayload(data: {
  placement: "card" | "wide_banner";
  title: string;
  description?: string | null;
  badge?: string | null;
  image_path?: string | null;
  image_alt?: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  is_published: boolean;
  sort_order: number;
}) {
  return {
    ...data,
    starts_at: data.starts_at ? new Date(data.starts_at).toISOString() : null,
    ends_at: data.ends_at ? new Date(data.ends_at).toISOString() : null,
  };
}

export async function createPromotionAction(
  input: unknown
): Promise<ActionResult<Promotion>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = promotionSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali data promo.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("promotions")
      .insert(normalizePromotionPayload(parsed.data))
      .select("*")
      .single<Promotion>();

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("promotions");
    revalidatePath("/admin/promotions");
    revalidatePath("/admin");

    return { ok: true, message: "Promo berhasil ditambahkan.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menambah promo.",
    };
  }
}

export async function updatePromotionAction(
  id: string,
  input: unknown
): Promise<ActionResult<Promotion>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = promotionSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali data promo.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data: existing } = await supabase
      .from("promotions")
      .select("image_path")
      .eq("id", id)
      .maybeSingle<{ image_path: string | null }>();

    const { data, error } = await supabase
      .from("promotions")
      .update(normalizePromotionPayload(parsed.data))
      .eq("id", id)
      .select("*")
      .single<Promotion>();

    if (error) return { ok: false, message: error.message };

    if (
      existing?.image_path &&
      existing.image_path !== parsed.data.image_path
    ) {
      await deleteUnusedStorageFile(
        supabase,
        "promotion-images",
        existing.image_path
      );
    }

    revalidatePublicTags("promotions");
    revalidatePath("/admin/promotions");
    revalidatePath("/admin");

    return { ok: true, message: "Promo berhasil diperbarui.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui promo.",
    };
  }
}

export async function togglePromotionPublishedAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase
      .from("promotions")
      .update({ is_published: isPublished })
      .eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("promotions");
    revalidatePath("/admin/promotions");
    revalidatePath("/admin");

    return {
      ok: true,
      message: isPublished ? "Promo diterbitkan." : "Promo dijadikan draft.",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal mengubah status promo.",
    };
  }
}

export async function deletePromotionAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();

    const { data: existing } = await supabase
      .from("promotions")
      .select("image_path")
      .eq("id", id)
      .maybeSingle<{ image_path: string | null }>();

    const { error } = await supabase.from("promotions").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };

    if (existing?.image_path) {
      await deleteUnusedStorageFile(
        supabase,
        "promotion-images",
        existing.image_path
      );
    }

    revalidatePublicTags("promotions");
    revalidatePath("/admin/promotions");
    revalidatePath("/admin");

    return { ok: true, message: "Promo berhasil dihapus." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menghapus promo.",
    };
  }
}
