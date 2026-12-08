"use server";

import { revalidatePath } from "next/cache";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { requireAdminAction } from "@/lib/supabase/auth";
import {
  publicReviewSchema,
  reviewModerationSchema,
} from "@/lib/validations/schemas";
import { formatZodErrors, revalidatePublicTags } from "./helpers";
import type { ActionResult, Review } from "@/types/database";

export async function submitPublicReviewAction(
  input: unknown
): Promise<ActionResult> {
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) {
      return {
        ok: false,
        message: "Database belum terhubung. Hubungi admin untuk konfigurasi.",
      };
    }

    const parsed = publicReviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali nama, cabang, dan isi ulasan Anda.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    // Never trust client status or is_featured: always enforce pending + false
    const { error } = await supabase.from("reviews").insert({
      outlet_id: parsed.data.outlet_id,
      customer_name: parsed.data.customer_name,
      customer_label: "Pelanggan Reguler",
      message: parsed.data.message,
      rating: parsed.data.rating,
      status: "pending",
      is_featured: false,
    });

    if (error) {
      return {
        ok: false,
        message: "Gagal mengirim ulasan. Silakan coba beberapa saat lagi.",
      };
    }

    revalidatePath("/admin/reviews");
    revalidatePath("/admin");

    return {
      ok: true,
      message:
        "Ulasan kamu berhasil dikirim dan sedang menunggu persetujuan admin.",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal mengirim ulasan.",
    };
  }
}

export async function moderateReviewAction(
  id: string,
  input: unknown
): Promise<ActionResult<Review>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = reviewModerationSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Status moderasi tidak valid.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("reviews")
      .update({
        status: parsed.data.status,
        is_featured:
          parsed.data.status === "approved" ? parsed.data.is_featured : false,
        customer_label: parsed.data.customer_label,
      })
      .eq("id", id)
      .select("*, outlet:outlets(id, name, slug)")
      .single<Review>();

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("reviews");
    revalidatePath("/admin/reviews");
    revalidatePath("/admin");

    return { ok: true, message: "Status ulasan diperbarui.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal memoderasi ulasan.",
    };
  }
}

export async function deleteReviewAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("reviews").delete().eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("reviews");
    revalidatePath("/admin/reviews");
    revalidatePath("/admin");

    return { ok: true, message: "Ulasan berhasil dihapus." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menghapus ulasan.",
    };
  }
}
