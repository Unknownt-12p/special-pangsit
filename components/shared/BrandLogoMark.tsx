import Image from "next/image";

interface BrandLogoMarkProps {
  logoPath: string | null;
  logoAlt?: string | null;
  brandName: string;
  size?: number;
  className?: string;
}

export function BrandLogoMark({
  logoPath,
  logoAlt,
  brandName,
  size = 32,
  className = "",
}: BrandLogoMarkProps) {
  if (logoPath) {
    return (
      <Image
        src={logoPath}
        alt={logoAlt || `Logo ${brandName}`}
        width={size}
        height={size}
        className={`rounded-xl object-cover shadow-sm ring-1 ring-brand-sunflower/40 ${className}`}
      />
    );
  }

  const initials = brandName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "SP";

  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center rounded-xl bg-brand-red text-brand-cream font-display font-extrabold text-xs tracking-tight shadow-sm ring-1 ring-brand-sunflower/50 shrink-0 ${className}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
