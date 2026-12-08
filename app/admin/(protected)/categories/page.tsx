import { getAdminCategories } from "@/lib/queries/admin";
import { CategoriesManager } from "@/components/admin/CategoriesManager";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-extrabold text-lg text-brand-dark">
          Kelola Kategori Menu
        </h2>
        <p className="text-xs text-brand-gray">
          Kategori aktif otomatis muncul sebagai filter pada website publik.
        </p>
      </div>
      <CategoriesManager initialCategories={categories} />
    </div>
  );
}
