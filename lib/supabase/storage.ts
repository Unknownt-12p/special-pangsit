import { getSupabaseEnv } from "./env";
import type { StorageBucket } from "@/types/database";
import type { SupabaseClient } from "@supabase/supabase-js";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function isManagedStoragePath(pathOrUrl: string | null | undefined): boolean {
  if (!pathOrUrl) return false;
  const trimmed = pathOrUrl.trim();
  return (
    trimmed.length > 0 &&
    !trimmed.startsWith("http://") &&
    !trimmed.startsWith("https://") &&
    !trimmed.startsWith("/")
  );
}

export function resolveMediaUrl(
  bucket: StorageBucket,
  pathOrUrl: string | null | undefined
): string | null {
  if (!pathOrUrl) return null;
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return null;

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }

  const { url } = getSupabaseEnv();
  if (!url) return null;

  const normalizedPath = trimmed.replace(/^\/+/, "");
  return `${url.replace(/\/+$/, "")}/storage/v1/object/public/${bucket}/${normalizedPath}`;
}

export async function deleteUnusedStorageFile(
  supabase: SupabaseClient,
  bucket: StorageBucket,
  pathOrUrl: string | null | undefined
): Promise<void> {
  if (!isManagedStoragePath(pathOrUrl) || !pathOrUrl) return;

  const targetPath = pathOrUrl.trim();
  let refCount = 0;

  if (bucket === "menu-images") {
    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("image_path", targetPath);
    refCount = count ?? 0;
  } else if (bucket === "promotion-images") {
    const { count } = await supabase
      .from("promotions")
      .select("id", { count: "exact", head: true })
      .eq("image_path", targetPath);
    refCount = count ?? 0;
  } else if (bucket === "gallery-images") {
    const { count } = await supabase
      .from("gallery_items")
      .select("id", { count: "exact", head: true })
      .eq("image_path", targetPath);
    refCount = count ?? 0;
  } else if (bucket === "site-assets") {
    const { count } = await supabase
      .from("site_settings")
      .select("id", { count: "exact", head: true })
      .or(
        `logo_path.eq.${targetPath},hero_image_path.eq.${targetPath},og_image_path.eq.${targetPath}`
      );
    refCount = count ?? 0;
  }

  if (refCount === 0) {
    await supabase.storage.from(bucket).remove([targetPath]);
  }
}
