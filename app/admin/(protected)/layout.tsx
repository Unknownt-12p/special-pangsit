import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Dashboard Admin - Special Pangsit",
  robots: { index: false, follow: false },
};

function AdminShellSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] flex">
      <div className="hidden lg:block w-64 bg-brand-dark" />
      <div className="flex-1 p-8 space-y-6 animate-pulse">
        <div className="h-10 w-56 rounded-xl bg-white" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-28 rounded-2xl bg-white" />
          <div className="h-28 rounded-2xl bg-white" />
          <div className="h-28 rounded-2xl bg-white" />
        </div>
      </div>
    </div>
  );
}

async function AdminProtectedGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await requireAdminPage();

  return (
    <AdminShell
      adminName={profile.full_name || "Admin"}
      adminEmail={user.email || ""}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminProtectedGate>{children}</AdminProtectedGate>
    </Suspense>
  );
}
