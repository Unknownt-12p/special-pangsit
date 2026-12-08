import { getAdminCategories, getAdminProducts } from "@/lib/queries/admin";
import { ProductsTable } from "@/components/admin/ProductsTable";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-extrabold text-lg text-brand-dark">
          Daftar Menu &amp; Produk
        </h2>
        <p className="text-xs text-brand-gray">
          Kelola harga, status ketersediaan, varian, dan topping setiap produk.
        </p>
      </div>
      <ProductsTable initialProducts={products} categories={categories} />
    </div>
  );
}
