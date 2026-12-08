"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  createAnnouncementAction,
  deleteAnnouncementAction,
  toggleAnnouncementActiveAction,
  updateAnnouncementAction,
} from "@/lib/actions/announcements";
import { ConfirmDialog } from "./ConfirmDialog";
import { StatusBadge } from "./StatusBadge";
import { useToast } from "./ToastProvider";
import type { Announcement } from "@/types/database";

interface AnnouncementsManagerProps {
  initialAnnouncements: Announcement[];
}

export function AnnouncementsManager({
  initialAnnouncements,
}: AnnouncementsManagerProps) {
  const { showToast } = useToast();
  const [items, setItems] = useState<Announcement[]>(initialAnnouncements);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [message, setMessage] = useState("");
  const [sortOrder, setSortOrder] = useState(initialAnnouncements.length + 1);
  const [isActive, setIsActive] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);
  const [isPending, startTransition] = useTransition();

  function resetForm() {
    setEditing(null);
    setMessage("");
    setSortOrder(items.length + 1);
    setIsActive(true);
  }

  function startEdit(item: Announcement) {
    setEditing(item);
    setMessage(item.message);
    setSortOrder(item.sort_order);
    setIsActive(item.is_active);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        message,
        sort_order: sortOrder,
        is_active: isActive,
      };
      const res = editing
        ? await updateAnnouncementAction(editing.id, payload)
        : await createAnnouncementAction(payload);

      if (!res.ok || !res.data) {
        showToast("error", res.message);
        return;
      }

      if (editing) {
        setItems((prev) =>
          prev
            .map((a) => (a.id === editing.id ? res.data! : a))
            .sort((a, b) => a.sort_order - b.sort_order)
        );
      } else {
        setItems((prev) =>
          [...prev, res.data!].sort((a, b) => a.sort_order - b.sort_order)
        );
      }

      showToast("success", res.message);
      resetForm();
    });
  }

  function handleToggle(item: Announcement) {
    startTransition(async () => {
      const next = !item.is_active;
      const res = await toggleAnnouncementActiveAction(item.id, next);
      if (!res.ok) {
        showToast("error", res.message);
        return;
      }
      setItems((prev) =>
        prev.map((a) => (a.id === item.id ? { ...a, is_active: next } : a))
      );
      showToast("success", res.message);
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteAnnouncementAction(deleteTarget.id);
      if (!res.ok) {
        showToast("error", res.message);
        setDeleteTarget(null);
        return;
      }
      setItems((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      showToast("success", res.message);
      setDeleteTarget(null);
    });
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-5 border border-brand-sunflower/45 shadow-card space-y-4"
      >
        <h3 className="font-display font-bold text-sm text-brand-dark">
          {editing ? "Edit Pesan Ticker" : "Tambah Pesan Ticker Baru"}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7">
            <input
              type="text"
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Contoh: BUKA SETIAP HARI 10.00 - 23.00 WIB"
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="sm:col-span-2">
            <input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              aria-label="Urutan"
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-sunflower/45 text-xs focus:outline-none focus:border-brand-red"
            />
          </div>
          <div className="sm:col-span-3 flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-dark cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-brand-red"
              />
              <span>Aktif</span>
            </label>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-brand-red hover:bg-brand-darkRed text-brand-cream text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{editing ? "Simpan" : "Tambah"}</span>
            </button>
          </div>
        </div>

        {editing && (
          <button
            type="button"
            onClick={resetForm}
            className="text-xs font-semibold text-brand-gray hover:text-brand-red cursor-pointer"
          >
            Batal edit
          </button>
        )}
      </form>

      <div className="bg-white rounded-2xl border border-brand-sunflower/35 shadow-card overflow-hidden">
        {items.length === 0 ? (
          <div className="p-8 text-center text-xs text-brand-gray">
            Belum ada pesan ticker.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-4 flex items-center justify-between gap-3 hover:bg-brand-cream/30 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-brand-gray w-6">
                    #{item.sort_order}
                  </span>
                  <span className="font-semibold text-brand-dark truncate">
                    {item.message}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggle(item)}
                    className="cursor-pointer"
                  >
                    <StatusBadge variant={item.is_active ? "success" : "neutral"}>
                      {item.is_active ? "Aktif" : "Nonaktif"}
                    </StatusBadge>
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    aria-label="Edit ticker"
                    className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label="Hapus ticker"
                    className="p-1.5 rounded-lg border border-gray-200 hover:border-brand-red text-brand-gray hover:text-brand-red cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Pesan Ticker"
        description={`Yakin ingin menghapus "${deleteTarget?.message}"?`}
        loading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
