"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/supabase/auth";
import { normalizeWhatsappNumber } from "@/lib/utils/format";
import {
  outletPlatformLinkSchema,
  outletSchema,
} from "@/lib/validations/schemas";
import { formatZodErrors, revalidatePublicTags } from "./helpers";
import type { ActionResult, Outlet, OutletPlatformLink } from "@/types/database";

function normalizeOutletInput(data: {
  name: string;
  slug: string;
  address?: string | null;
  whatsapp_number?: string | null;
  whatsapp_verified: boolean;
  opening_hours?: string | null;
  maps_url?: string | null;
  is_active: boolean;
  sort_order: number;
}) {
  let normalizedNumber: string | null = null;
  let verified = false;

  if (data.whatsapp_number) {
    const res = normalizeWhatsappNumber(data.whatsapp_number);
    if (res.valid) {
      normalizedNumber = res.normalized;
      verified = data.whatsapp_verified;
    }
  }

  return {
    ...data,
    whatsapp_number: normalizedNumber,
    whatsapp_verified: verified,
  };
}

export async function createOutletAction(
  input: unknown
): Promise<ActionResult<Outlet>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = outletSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali data outlet.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("outlets")
      .insert(normalizeOutletInput(parsed.data))
      .select("*")
      .single<Outlet>();

    if (error) {
      if (error.code === "23505") {
        return { ok: false, message: "Slug outlet sudah digunakan." };
      }
      return { ok: false, message: error.message };
    }

    revalidatePublicTags("outlets");
    revalidatePath("/admin/outlets");
    revalidatePath("/admin");

    return { ok: true, message: "Outlet berhasil ditambahkan.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menambah outlet.",
    };
  }
}

export async function updateOutletAction(
  id: string,
  input: unknown
): Promise<ActionResult<Outlet>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = outletSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Periksa kembali data outlet.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("outlets")
      .update(normalizeOutletInput(parsed.data))
      .eq("id", id)
      .select("*")
      .single<Outlet>();

    if (error) {
      if (error.code === "23505") {
        return { ok: false, message: "Slug outlet sudah digunakan." };
      }
      return { ok: false, message: error.message };
    }

    revalidatePublicTags("outlets");
    revalidatePath("/admin/outlets");
    revalidatePath("/admin");

    return { ok: true, message: "Data outlet diperbarui.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui outlet.",
    };
  }
}

export async function toggleOutletActiveAction(
  id: string,
  isActive: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase
      .from("outlets")
      .update({ is_active: isActive })
      .eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("outlets");
    revalidatePath("/admin/outlets");
    revalidatePath("/admin");

    return {
      ok: true,
      message: isActive ? "Outlet diaktifkan." : "Outlet dinonaktifkan.",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal mengubah status outlet.",
    };
  }
}

export async function deleteOutletAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("outlets").delete().eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("outlets", "reviews");
    revalidatePath("/admin/outlets");
    revalidatePath("/admin");

    return { ok: true, message: "Outlet berhasil dihapus." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menghapus outlet.",
    };
  }
}

// ---------------- Outlet Platform Links ----------------

export async function createOutletPlatformLinkAction(
  input: unknown
): Promise<ActionResult<OutletPlatformLink>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = outletPlatformLinkSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Data tautan platform tidak valid.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("outlet_platform_links")
      .insert(parsed.data)
      .select("*")
      .single<OutletPlatformLink>();

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("outlets");
    revalidatePath("/admin/outlets");

    return { ok: true, message: "Tautan platform ditambahkan.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menambah tautan platform.",
    };
  }
}

export async function updateOutletPlatformLinkAction(
  id: string,
  input: unknown
): Promise<ActionResult<OutletPlatformLink>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = outletPlatformLinkSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: "Data tautan platform tidak valid.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { data, error } = await supabase
      .from("outlet_platform_links")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single<OutletPlatformLink>();

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("outlets");
    revalidatePath("/admin/outlets");

    return { ok: true, message: "Tautan platform diperbarui.", data };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui tautan platform.",
    };
  }
}

export async function deleteOutletPlatformLinkAction(
  id: string
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase
      .from("outlet_platform_links")
      .delete()
      .eq("id", id);

    if (error) return { ok: false, message: error.message };

    revalidatePublicTags("outlets");
    revalidatePath("/admin/outlets");

    return { ok: true, message: "Tautan platform dihapus." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal menghapus tautan platform.",
    };
  }
}
