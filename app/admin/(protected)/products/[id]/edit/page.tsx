import { notFound } from "next/navigation";
import { getAdminCategories, getAdminProductById } from "@/lib/queries/admin";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductVariantsToppingsManager } from "@/components/admin/ProductVariantsToppingsManager";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getAdminCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-extrabold text-lg text-brand-dark">
          Edit Produk: {product.name}
        </h2>
        <p className="text-xs text-brand-gray">
          Perubahan otomatis memperbarui tampilan website publik.
        </p>
      </div>

      <ProductForm categories={categories} initialProduct={product} />

      <ProductVariantsToppingsManager
        productId={product.id}
        initialVariants={product.variants}
        initialToppings={product.toppings}
      />
    </div>
  );
}
