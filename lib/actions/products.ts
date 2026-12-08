"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/supabase/auth";
import { deleteUnusedStorageFile } from "@/lib/supabase/storage";
import {
  productSchema,
  productToppingSchema,
  productVariantSchema,
} from "@/lib/validations/schemas";
import { formatZodErrors, revalidatePublicTags } from "./helpers";
import type {
  ActionResult,
  Product,
  ProductTopping,
  ProductVariant,
} from "@/types/database";

export async function createProductAction(
  input: unknown
): Promise<ActionResult<Product>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = productSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali data produk.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("products")
      .insert(parsed.data)
      .select("*")
      .single<Product>();

    if (error) {
      if (error.code === "23505") {
        return { ok: false, message: "Slug produk sudah digunakan." };
      }
      return { ok: false, message: error.message };
    }

    revalidatePublicTags("products");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return { ok: true, message: "Produk berhasil ditambahkan.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menambah produk.",
    };
  }
}

export async function updateProductAction(
  id: string,
  input: unknown
): Promise<ActionResult<Product>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = productSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali data produk.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data: existing } = await supabase
      .from("products")
      .select("image_path")
      .eq("id", id)
      .maybeSingle<{ image_path: string | null }>();

    const { data, error } = await supabase
      .from("products")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single<Product>();

    if (error) {
      if (error.code === "23505") {
        return { ok: false, message: "Slug produk sudah digunakan." };
      }
      return { ok: false, message: error.message };
    }

    if (
      existing?.image_path &&
      existing.image_path !== parsed.data.image_path
    ) {
      await deleteUnusedStorageFile(supabase, "menu-images", existing.image_path);
    }

    revalidatePublicTags("products");
    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${id}/edit`);
    revalidatePath("/admin");

    return { ok: true, message: "Produk berhasil diperbarui.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui produk.",
    };
  }
}

export async function toggleProductFlagAction(
  id: string,
  field: "is_active" | "is_available" | "is_featured",
  value: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase
      .from("products")
      .update({ [field]: value })
      .eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("products");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return { ok: true, message: "Status produk diperbarui." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal mengubah status produk.",
    };
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();

    const { data: existing } = await supabase
      .from("products")
      .select("image_path")
      .eq("id", id)
      .maybeSingle<{ image_path: string | null }>();

    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };

    if (existing?.image_path) {
      await deleteUnusedStorageFile(supabase, "menu-images", existing.image_path);
    }

    revalidatePublicTags("products");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return { ok: true, message: "Produk berhasil dihapus." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menghapus produk.",
    };
  }
}

// ---------------- Variants ----------------

export async function createVariantAction(
  input: unknown
): Promise<ActionResult<ProductVariant>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = productVariantSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Data varian tidak valid.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    if (parsed.data.is_default) {
      await supabase
        .from("product_variants")
        .update({ is_default: false })
        .eq("product_id", parsed.data.product_id);
    }

    const { data, error } = await supabase
      .from("product_variants")
      .insert(parsed.data)
      .select("*")
      .single<ProductVariant>();

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("products");
    revalidatePath(`/admin/products/${parsed.data.product_id}/edit`);

    return { ok: true, message: "Varian ditambahkan.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menambah varian.",
    };
  }
}

export async function updateVariantAction(
  id: string,
  input: unknown
): Promise<ActionResult<ProductVariant>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = productVariantSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Data varian tidak valid.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    if (parsed.data.is_default) {
      await supabase
        .from("product_variants")
        .update({ is_default: false })
        .eq("product_id", parsed.data.product_id);
    }

    const { data, error } = await supabase
      .from("product_variants")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single<ProductVariant>();

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("products");
    revalidatePath(`/admin/products/${parsed.data.product_id}/edit`);

    return { ok: true, message: "Varian diperbarui.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui varian.",
    };
  }
}

export async function deleteVariantAction(
  id: string,
  productId: string
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase
      .from("product_variants")
      .delete()
      .eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("products");
    revalidatePath(`/admin/products/${productId}/edit`);

    return { ok: true, message: "Varian dihapus." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menghapus varian.",
    };
  }
}

// ---------------- Toppings ----------------

export async function createToppingAction(
  input: unknown
): Promise<ActionResult<ProductTopping>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = productToppingSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Data topping tidak valid.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("product_toppings")
      .insert(parsed.data)
      .select("*")
      .single<ProductTopping>();

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("products");
    revalidatePath(`/admin/products/${parsed.data.product_id}/edit`);

    return { ok: true, message: "Topping ditambahkan.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menambah topping.",
    };
  }
}

export async function updateToppingAction(
  id: string,
  input: unknown
): Promise<ActionResult<ProductTopping>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = productToppingSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Data topping tidak valid.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("product_toppings")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single<ProductTopping>();

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("products");
    revalidatePath(`/admin/products/${parsed.data.product_id}/edit`);

    return { ok: true, message: "Topping diperbarui.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui topping.",
    };
  }
}

export async function deleteToppingAction(
  id: string,
  productId: string
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase
      .from("product_toppings")
      .delete()
      .eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("products");
    revalidatePath(`/admin/products/${productId}/edit`);

    return { ok: true, message: "Topping dihapus." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menghapus topping.",
    };
  }
}
