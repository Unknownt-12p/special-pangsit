import { getAdminGalleryItems } from "@/lib/queries/admin";
import { GalleryManager } from "@/components/admin/GalleryManager";

export default async function AdminGalleryPage() {
  const items = await getAdminGalleryItems();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-extrabold text-lg text-brand-dark">
          Kelola Galeri Outlet
        </h2>
        <p className="text-xs text-brand-gray">
          Unggah dan atur urutan foto suasana Special Pangsit.
        </p>
      </div>
      <GalleryManager initialItems={items} />
    </div>
  );
}
