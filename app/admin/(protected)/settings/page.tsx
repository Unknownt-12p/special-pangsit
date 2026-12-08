import { getAdminSiteSettings } from "@/lib/queries/admin";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function AdminSettingsPage() {
  const settings = await getAdminSiteSettings();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-extrabold text-lg text-brand-dark">
          Pengaturan Website
        </h2>
        <p className="text-xs text-brand-gray">
          Kelola identitas merek, konten hero, footer, tautan media sosial, dan SEO.
        </p>
      </div>
      <SettingsForm initialSettings={settings} />
    </div>
  );
}
