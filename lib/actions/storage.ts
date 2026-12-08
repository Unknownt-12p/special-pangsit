"use server";

import { randomUUID } from "node:crypto";
import { requireAdminAction } from "@/lib/supabase/auth";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  resolveMediaUrl,
} from "@/lib/supabase/storage";
import type { ActionResult, StorageBucket } from "@/types/database";

const VALID_BUCKETS: StorageBucket[] = [
  "menu-images",
  "promotion-images",
  "gallery-images",
  "site-assets",
];

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function uploadAdminImageAction(
  formData: FormData
): Promise<ActionResult<{ path: string; publicUrl: string }>> {
  try {
    const { supabase } = await requireAdminAction();

    const file = formData.get("file");
    const bucket = String(formData.get("bucket") || "") as StorageBucket;
    const folder = String(formData.get("folder") || "uploads").replace(
      /[^a-zA-Z0-9_-]/g,
      ""
    );

    if (!VALID_BUCKETS.includes(bucket)) {
      return { ok: false, message: "Bucket storage tidak valid." };
    }

    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, message: "File gambar wajib dipilih." };
    }

    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      return {
        ok: false,
        message: "Format file harus JPEG, PNG, atau WebP.",
      };
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return {
        ok: false,
        message: "Ukuran file maksimal 5 MB.",
      };
    }

    const ext = MIME_TO_EXT[file.type] || "webp";
    const filePath = `${folder}/${Date.now()}-${randomUUID()}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error } = await supabase.storage
      .from(bucket)
      .upload(filePath, arrayBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      return {
        ok: false,
        message: `Gagal mengunggah gambar: ${error.message}`,
      };
    }

    const publicUrl = resolveMediaUrl(bucket, filePath) || filePath;
    return {
      ok: true,
      message: "Gambar berhasil diunggah.",
      data: { path: filePath, publicUrl },
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal mengunggah gambar.",
    };
  }
}
