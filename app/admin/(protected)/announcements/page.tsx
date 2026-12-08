import { getAdminAnnouncements } from "@/lib/queries/admin";
import { AnnouncementsManager } from "@/components/admin/AnnouncementsManager";

export default async function AdminAnnouncementsPage() {
  const announcements = await getAdminAnnouncements();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-extrabold text-lg text-brand-dark">
          Kelola Ticker Informasi
        </h2>
        <p className="text-xs text-brand-gray">
          Pesan aktif akan tampil pada pita merah berjalan di website publik.
        </p>
      </div>
      <AnnouncementsManager initialAnnouncements={announcements} />
    </div>
  );
}
