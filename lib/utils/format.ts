export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  return `Rp ${safe.toLocaleString("id-ID")}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normalizeWhatsappNumber(raw: string): {
  valid: boolean;
  normalized: string;
} {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) {
    return { valid: false, normalized: "" };
  }

  let normalized = digits;
  if (normalized.startsWith("0")) {
    normalized = `62${normalized.slice(1)}`;
  } else if (normalized.startsWith("8")) {
    normalized = `62${normalized}`;
  }

  const valid = /^62\d{8,13}$/.test(normalized);
  return { valid, normalized };
}

export function formatWhatsappDisplay(normalized: string | null | undefined): string {
  if (!normalized) return "Belum dikonfirmasi admin";
  const digits = normalized.replace(/[^\d]/g, "");
  if (digits.startsWith("62")) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function sanitizeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("#")) {
    return /^#[a-zA-Z0-9_-]+$/.test(trimmed) ? trimmed : null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function isExternalHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return url.startsWith("http://") || url.startsWith("https://");
}
