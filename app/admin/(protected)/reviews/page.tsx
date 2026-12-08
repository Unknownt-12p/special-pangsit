import { getAdminReviews } from "@/lib/queries/admin";
import { ReviewsManager } from "@/components/admin/ReviewsManager";

export default async function AdminReviewsPage() {
  const reviews = await getAdminReviews();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-extrabold text-lg text-brand-dark">
          Moderasi Ulasan Pelanggan
        </h2>
        <p className="text-xs text-brand-gray">
          Hanya ulasan berstatus &ldquo;Disetujui&rdquo; yang tampil di website publik.
        </p>
      </div>
      <ReviewsManager initialReviews={reviews} />
    </div>
  );
}
