"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { uploadAdminImageAction } from "@/lib/actions/storage";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  resolveMediaUrl,
} from "@/lib/supabase/storage";
import type { StorageBucket } from "@/types/database";

interface ImageUploaderProps {
  label: string;
  bucket: StorageBucket;
  folder: string;
  value: string | null;
  onChange: (newPath: string | null) => void;
  helperText?: string;
}

export function ImageUploader({
  label,
  bucket,
  folder,
  value,
  onChange,
  helperText,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = resolveMediaUrl(bucket, value);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      setError("Format file harus JPEG, PNG, atau WebP.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError("Ukuran file maksimal 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", bucket);
      formData.append("folder", folder);

      const res = await uploadAdminImageAction(formData);
      if (!res.ok || !res.data) {
        setError(res.message || "Gagal mengunggah gambar.");
      } else {
        onChange(res.data.path);
      }
    } catch {
      setError("Terjadi kesalahan saat mengunggah gambar.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-brand-dark">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative w-28 h-24 rounded-2xl border border-brand-sunflower/45 bg-brand-cream/60 overflow-hidden flex items-center justify-center shrink-0">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <ImagePlus className="w-6 h-6 text-brand-gray/50" />
          )}
        </div>

        <div className="flex-1 space-y-2 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-red hover:bg-brand-darkRed disabled:opacity-60 text-brand-cream text-xs font-bold transition cursor-pointer"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Mengunggah...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>{value ? "Ganti Gambar" : "Upload Gambar"}</span>
                </>
              )}
            </button>

            {value && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange(null)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-gray-200 hover:bg-brand-lightRed hover:text-brand-darkRed text-xs font-semibold text-brand-gray transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            )}
          </div>

          <p className="text-[11px] text-brand-gray">
            {helperText || "Format JPEG, PNG, atau WebP. Maksimal 5 MB."}
          </p>

          {error && (
            <p className="text-[11px] font-semibold text-brand-red">{error}</p>
          )}
        </div>
      </div>
    </div>
  );
}
