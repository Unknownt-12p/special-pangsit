interface StatusBadgeProps {
  variant: "success" | "warning" | "danger" | "neutral";
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<StatusBadgeProps["variant"], string> = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-brand-lightRed text-brand-darkRed border-brand-red/25",
  neutral: "bg-gray-100 text-gray-600 border-gray-200",
};

export function StatusBadge({ variant, children }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${VARIANT_CLASSES[variant]}`}
    >
      {children}
    </span>
  );
}
