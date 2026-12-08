import { getAdminOutlets } from "@/lib/queries/admin";
import { OutletsManager } from "@/components/admin/OutletsManager";

export default async function AdminOutletsPage() {
  const outlets = await getAdminOutlets();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-extrabold text-lg text-brand-dark">
          Kelola Outlet &amp; Tautan Platform
        </h2>
        <p className="text-xs text-brand-gray">
          Pastikan nomor WhatsApp outlet dikonfirmasi sebelum digunakan untuk checkout publik.
        </p>
      </div>
      <OutletsManager initialOutlets={outlets} />
    </div>
  );
}
