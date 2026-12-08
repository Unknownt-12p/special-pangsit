import { getAdminCategories } from "@/lib/queries/admin";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function AdminNewProductPage() {
  const categories = await getAdminCategories();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-extrabold text-lg text-brand-dark">
          Tambah Produk Baru
        </h2>
        <p className="text-xs text-brand-gray">
          Isi detail produk lalu tambahkan varian dan topping di langkah berikutnya.
        </p>
      </div>
      <ProductForm categories={categories} />
    </div>
  );
}
