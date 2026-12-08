import { getAdminPromotions } from "@/lib/queries/admin";
import { PromotionsManager } from "@/components/admin/PromotionsManager";

export default async function AdminPromotionsPage() {
  const promotions = await getAdminPromotions();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-extrabold text-lg text-brand-dark">
          Kelola Promo &amp; Update
        </h2>
        <p className="text-xs text-brand-gray">
          Atur kartu promo dan banner lebar kolaborasi beserta periode berlakunya.
        </p>
      </div>
      <PromotionsManager initialPromotions={promotions} />
    </div>
  );
}
