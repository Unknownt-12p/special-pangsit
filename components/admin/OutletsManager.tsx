"use client";

import { useState, useTransition } from "react";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createOutletAction,
  createOutletPlatformLinkAction,
  deleteOutletAction,
  deleteOutletPlatformLinkAction,
  toggleOutletActiveAction,
  updateOutletAction,
} from "@/lib/actions/outlets";
import { formatWhatsappDisplay, slugify } from "@/lib/utils/format";
import { ConfirmDialog } from "./ConfirmDialog";
import { StatusBadge } from "./StatusBadge";
import { useToast } from "./ToastProvider";
import type { OutletWithLinks } from "@/types/database";

interface OutletsManagerProps {
  initialOutlets: OutletWithLinks[];
}

export function OutletsManager({ initialOutlets }: OutletsManagerProps) {
  const { showToast } = useToast();
  const [outlets, setOutlets] = useState<OutletWithLinks[]>(initialOutlets);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<OutletWithLinks | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OutletWithLinks | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  // Outlet form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [address, setAddress] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [whatsappVerified, setWhatsappVerified] = useState(false);
  const [openingHours, setOpeningHours] = useState(
    "Setiap Hari: 10.00 – 23.00 WIB"
  );
  const [mapsUrl, setMapsUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);

  // Per-outlet new platform link state
  const [linkDrafts, setLinkDrafts] = useState<
    Record<string, { platformName: string; url: string }>
  >({});

  function openCreate() {
    setEditing(null);
    setName("");
    setSlug("");
    setSlugTouched(false);
    setAddress("");
    setWhatsappNumber("");
    setWhatsappVerified(false);
    setOpeningHours("Setiap Hari: 10.00 – 23.00 WIB");
    setMapsUrl("");
    setIsActive(true);
    setSortOrder(outlets.length + 1);
    setFormOpen(true);
  }

  function openEdit(outlet: OutletWithLinks) {
    setEditing(outlet);
    setName(outlet.name);
    setSlug(outlet.slug);
    setSlugTouched(true);
    setAddress(outlet.address || "");
    setWhatsappNumber(outlet.whatsapp_number || "");
    setWhatsappVerified(outlet.whatsapp_verified);
    setOpeningHours(outlet.opening_hours || "");
    setMapsUrl(outlet.maps_url || "");
    setIsActive(outlet.is_active);
    setSortOrder(outlet.sort_order);
    setFormOpen(true);
  }

  function handleSaveOutlet(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        name,
        slug,
        address: address || null,
        whatsapp_number: whatsappNumber || null,
        whatsapp_verified: Boolean(whatsappNumber && whatsappVerified),
        opening_hours: openingHours || null,
        maps_url: mapsUrl || null,
        is_active: isActive,
        sort_order: sortOrder,
      };

      const res = editing
        ? await updateOutletAction(editing.id, payload)
        : await createOutletAction(payload);

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      if (editing) {
        setOutlets((prev) =>
          prev
            .map((o) =>
              o.id === editing.id
                ? { ...res.data!, platform_links: o.platform_links }
                : o
            )
            .sort((a, b) => a.sort_order - b.sort_order)
        );
      } else {
        setOutlets((prev) =>
          [...prev, { ...res.data!, platform_links: [] }].sort(
            (a, b) => a.sort_order - b.sort_order
          )
        );
      }

      showToast("success", res.message);
      setFormOpen(false);
    });
  }

  function handleToggleOutlet(outlet: OutletWithLinks) {
    startTransition(async () => {
      const next = !outlet.is_active;
      const res = await toggleOutletActiveAction(outlet.id, next);
      if (!res.ok) {
        showToast("error", res.message);
        return;
      }
      setOutlets((prev) =>
        prev.map((o) => (o.id === outlet.id ? { ...o, is_active: next } : o))
      );
      showToast("success", res.message);
    });
  }

  function handleDeleteOutlet() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteOutletAction(deleteTarget.id);
      if (!res.ok) {
        showToast("error", res.message);
        setDeleteTarget(null);
        return;
      }
      setOutlets((prev) => prev.filter((o) => o.id !== deleteTarget.id));
      showToast("success", res.message);
      setDeleteTarget(null);
    });
  }

  function handleAddPlatformLink(outletId: string, e: React.FormEvent) {
    e.preventDefault();
    const draft = linkDrafts[outletId];
    if (!draft?.platformName || !draft?.url) return;

    startTransition(async () => {
      const outlet = outlets.find((o) => o.id === outletId);
      const res = await createOutletPlatformLinkAction({
        outlet_id: outletId,
        platform_name: draft.platformName,
        url: draft.url,
        is_active: true,
        sort_order: (outlet?.platform_links.length ?? 0) + 1,
      });

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      setOutlets((prev) =>
        prev.map((o) =>
          o.id === outletId
            ? { ...o, platform_links: [...o.platform_links, res.data!] }
            : o
        )
      );
      setLinkDrafts((prev) => ({
        ...prev,
        [outletId]: { platformName: "", url: "" },
      }));
      showToast("success", res.message);
    });
  }

  function handleDeletePlatformLink(outletId: string, linkId: string) {
    startTransition(async () => {
      const res = await deleteOutletPlatformLinkAction(linkId);
      if (!res.ok) {
        showToast("error", res.message);
        return;
      }
      setOutlets((prev) =>
        prev.map((o) =>
          o.id === outletId
            ? {
                ...o,
                platform_links: o.platform_links.filter((l) => l.id !== linkId),
              }
            : o
        )
      );
      showToast("success", res.message);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream text-xs font-bold shadow-redGlow transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Outlet</span>
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSaveOutlet}
          className="bg-white rounded-2xl p-6 border border-brand-sunflower/45 shadow-card space-y-4"
        >
          <h3 className="font-display font-bold text-sm text-brand-dark">
            {editing ? `Edit Outlet: ${editing.name}` : "Tambah Outlet Baru"}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Nama Outlet *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!slugTouched) setSlug(slugify(val));
                }}
                placeholder="Contoh: Outlet Kuningan"
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs font-mono focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-brand-dark">
                Alamat Lengkap
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Nomor WhatsApp Resmi (08xxx / 628xxx)
              </label>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="628xxxxxxxxxx"
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
              <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-brand-dark cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={whatsappVerified}
                  onChange={(e) => setWhatsappVerified(e.target.checked)}
                  className="w-3.5 h-3.5 accent-brand-red"
                />
                <span>Saya konfirmasi nomor WhatsApp ini resmi &amp; aktif</span>
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Jam Operasional
              </label>
              <input
                type="text"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                URL Google Maps
              </label>
              <input
                type="url"
                value={mapsUrl}
                onChange={(e) => setMapsUrl(e.target.value)}
                placeholder="https://maps.app.goo.gl/..."
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-brand-dark">
                Urutan Tampil
              </label>
              <input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-brand-dark cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 accent-brand-red"
            />
            <span>Outlet Aktif</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-brand-gray cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream text-xs font-bold cursor-pointer"
            >
              {isPending ? "Menyimpan..." : "Simpan Outlet"}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {outlets.map((outlet) => {
          const draft = linkDrafts[outlet.id] || { platformName: "", url: "" };
          const waReady = outlet.whatsapp_verified && outlet.whatsapp_number;

          return (
            <div
              key={outlet.id}
              className="bg-white rounded-2xl p-5 border border-brand-sunflower/40 shadow-card space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display font-bold text-base text-brand-dark">
                      {outlet.name}
                    </h3>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggleOutlet(outlet)}
                      className="cursor-pointer"
                    >
                      <StatusBadge
                        variant={outlet.is_active ? "success" : "neutral"}
                      >
                        {outlet.is_active ? "Aktif" : "Nonaktif"}
                      </StatusBadge>
                    </button>
                  </div>
                  <p className="text-[11px] text-brand-gray mt-1">
                    {outlet.address || "Alamat belum diisi"}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(outlet)}
                    aria-label={`Edit ${outlet.name}`}
                    className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(outlet)}
                    aria-label={`Hapus ${outlet.name}`}
                    className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-xs space-y-1.5 bg-brand-cream/60 rounded-xl p-3 border border-brand-sunflower/35">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-brand-gray">WhatsApp:</span>
                  <StatusBadge variant={waReady ? "success" : "warning"}>
                    {waReady
                      ? `Terverifikasi (${formatWhatsappDisplay(
                          outlet.whatsapp_number
                        )})`
                      : "Perlu Verifikasi Admin"}
                  </StatusBadge>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-brand-gray">Jam Buka:</span>
                  <span className="font-semibold text-brand-dark">
                    {outlet.opening_hours || "-"}
                  </span>
                </div>
              </div>

              {/* Platform Links */}
              <div className="space-y-2.5 pt-2 border-t border-gray-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-gray">
                  Tautan Platform Pemesanan
                </p>

                {outlet.platform_links.length > 0 && (
                  <div className="space-y-1.5">
                    {outlet.platform_links.map((link) => (
                      <div
                        key={link.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-gray-100 bg-brand-cream/30 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-brand-dark">
                            {link.platform_name}
                          </span>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-[11px] text-brand-red hover:underline truncate"
                          >
                            <span className="truncate">{link.url}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </div>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            handleDeletePlatformLink(outlet.id, link.id)
                          }
                          aria-label={`Hapus ${link.platform_name}`}
                          className="p-1 text-brand-gray hover:text-brand-red cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => handleAddPlatformLink(outlet.id, e)}
                  className="grid grid-cols-12 gap-2"
                >
                  <input
                    type="text"
                    required
                    value={draft.platformName}
                    onChange={(e) =>
                      setLinkDrafts((prev) => ({
                        ...prev,
                        [outlet.id]: {
                          ...draft,
                          platformName: e.target.value,
                        },
                      }))
                    }
                    placeholder="GoFood / GrabFood"
                    className="col-span-4 px-2.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
                  />
                  <input
                    type="url"
                    required
                    value={draft.url}
                    onChange={(e) =>
                      setLinkDrafts((prev) => ({
                        ...prev,
                        [outlet.id]: { ...draft, url: e.target.value },
                      }))
                    }
                    placeholder="https://..."
                    className="col-span-6 px-2.5 py-2 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
                  />
                  <button
                    type="submit"
                    disabled={isPending}
                    aria-label="Tambah tautan platform"
                    className="col-span-2 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Outlet"
        description={`Yakin ingin menghapus "${deleteTarget?.name}" beserta semua tautan platformnya?`}
        loading={isPending}
        onConfirm={handleDeleteOutlet}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
