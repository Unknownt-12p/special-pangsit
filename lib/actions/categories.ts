"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/supabase/auth";
import { categorySchema } from "@/lib/validations/schemas";
import { formatZodErrors, revalidatePublicTags } from "./helpers";
import type { ActionResult, Category } from "@/types/database";

export async function createCategoryAction(
  input: unknown
): Promise<ActionResult<Category>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = categorySchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali data kategori.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("categories")
      .insert(parsed.data)
      .select("*")
      .single<Category>();

    if (error) {
      if (error.code === "23505") {
        return { ok: false, message: "Slug kategori sudah digunakan." };
      }
      return { ok: false, message: error.message };
    }

    revalidatePublicTags("categories", "products");
    revalidatePath("/admin/categories");
    revalidatePath("/admin");

    return { ok: true, message: "Kategori berhasil ditambahkan.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menambah kategori.",
    };
  }
}

export async function updateCategoryAction(
  id: string,
  input: unknown
): Promise<ActionResult<Category>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = categorySchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali data kategori.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("categories")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single<Category>();

    if (error) {
      if (error.code === "23505") {
        return { ok: false, message: "Slug kategori sudah digunakan." };
      }
      return { ok: false, message: error.message };
    }

    revalidatePublicTags("categories", "products");
    revalidatePath("/admin/categories");
    revalidatePath("/admin");

    return { ok: true, message: "Kategori berhasil diperbarui.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui kategori.",
    };
  }
}

export async function toggleCategoryActiveAction(
  id: string,
  isActive: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase
      .from("categories")
      .update({ is_active: isActive })
      .eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("categories", "products");
    revalidatePath("/admin/categories");
    revalidatePath("/admin");

    return {
      ok: true,
      message: isActive ? "Kategori diaktifkan." : "Kategori dinonaktifkan.",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal mengubah status kategori.",
    };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();

    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id);

    if ((count ?? 0) > 0) {
      return {
        ok: false,
        message:
          "Kategori masih digunakan oleh produk. Pindahkan atau hapus produk terkait terlebih dahulu.",
      };
    }

    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("categories", "products");
    revalidatePath("/admin/categories");
    revalidatePath("/admin");

    return { ok: true, message: "Kategori berhasil dihapus." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menghapus kategori.",
    };
  }
}
