"use client";

import { useMemo, useState, useTransition } from "react";
import { Check, Sparkles, Star, Trash2, X } from "lucide-react";
import {
  deleteReviewAction,
  moderateReviewAction,
} from "@/lib/actions/reviews";
import { ConfirmDialog } from "./ConfirmDialog";
import { StatusBadge } from "./StatusBadge";
import { useToast } from "./ToastProvider";
import type { Review, ReviewStatus } from "@/types/database";

interface ReviewsManagerProps {
  initialReviews: Review[];
}

export function ReviewsManager({ initialReviews }: ReviewsManagerProps) {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [statusFilter, setStatusFilter] = useState<"all" | ReviewStatus>("all");
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    if (statusFilter === "all") return reviews;
    return reviews.filter((r) => r.status === statusFilter);
  }, [reviews, statusFilter]);

  function handleModerate(
    review: Review,
    status: ReviewStatus,
    isFeatured = review.is_featured
  ) {
    startTransition(async () => {
      const res = await moderateReviewAction(review.id, {
        status,
        is_featured: status === "approved" ? isFeatured : false,
        customer_label: review.customer_label || "Pelanggan Reguler",
      });

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? res.data! : r))
      );
      showToast("success", res.message);
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteReviewAction(deleteTarget.id);
      if (!res.ok) {
        showToast("error", res.message);
        setDeleteTarget(null);
        return;
      }
      setReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      showToast("success", res.message);
      setDeleteTarget(null);
    });
  }

  const statusBadgeVariant = (status: ReviewStatus) => {
    if (status === "approved") return "success";
    if (status === "rejected") return "danger";
    return "warning";
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: "Semua" },
            { key: "pending", label: "Pending" },
            { key: "approved", label: "Disetujui" },
            { key: "rejected", label: "Ditolak" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              statusFilter === tab.key
                ? "bg-brand-red text-brand-cream border-brand-red shadow-redGlow"
                : "bg-white text-brand-gray border-brand-sunflower/45 hover:text-brand-red"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center text-xs text-brand-gray border border-brand-sunflower/35">
            Tidak ada ulasan pada filter ini.
          </div>
        ) : (
          filtered.map((review) => (
            <div
              key={review.id}
              className="bg-white rounded-2xl p-5 border border-brand-sunflower/35 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-xs text-brand-dark">
                    {review.customer_name}
                  </span>
                  <span className="text-[11px] text-brand-gray">
                    ({review.customer_label})
                  </span>
                  {review.outlet?.name && (
                    <StatusBadge variant="neutral">
                      {review.outlet.name}
                    </StatusBadge>
                  )}
                  <StatusBadge variant={statusBadgeVariant(review.status)}>
                    {review.status === "approved"
                      ? "Disetujui"
                      : review.status === "rejected"
                      ? "Ditolak"
                      : "Pending"}
                  </StatusBadge>
                  {review.is_featured && (
                    <StatusBadge variant="warning">Unggulan</StatusBadge>
                  )}
                </div>

                {review.rating !== null && (
                  <div className="flex items-center gap-0.5 text-brand-spritz">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 fill-brand-sunflower"
                      />
                    ))}
                  </div>
                )}

                <p className="text-xs text-brand-dark leading-relaxed">
                  &ldquo;{review.message}&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {review.status !== "approved" && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleModerate(review, "approved")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Setujui</span>
                  </button>
                )}

                {review.status === "approved" && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      handleModerate(review, "approved", !review.is_featured)
                    }
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                      review.is_featured
                        ? "bg-amber-50 border-amber-300 text-amber-800"
                        : "bg-white border-gray-200 text-brand-gray hover:border-amber-300"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {review.is_featured ? "Batal Unggulan" : "Jadikan Unggulan"}
                    </span>
                  </button>
                )}

                {review.status !== "rejected" && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleModerate(review, "rejected", false)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red text-xs font-semibold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Tolak</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setDeleteTarget(review)}
                  aria-label="Hapus ulasan"
                  className="p-2 rounded-xl border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Ulasan"
        description={`Yakin ingin menghapus ulasan dari "${deleteTarget?.customer_name}"?`}
        loading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
