"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock, Loader2 } from "lucide-react";
import { loginAdminAction } from "@/lib/actions/auth";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await loginAdminAction(email, password);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      const safeNext = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.replace(safeNext);
      router.refresh();
    });
  }

  return (
    <div className="min-h-screen bg-brand-cream hero-glow flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-7 sm:p-8 shadow-2xl border border-brand-sunflower/45 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-red text-brand-cream flex items-center justify-center mx-auto shadow-redGlow">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display font-extrabold text-xl text-brand-dark">
            Login Admin <span className="text-brand-red">Special Pangsit</span>
          </h1>
          <p className="text-xs text-brand-gray">
            Masuk menggunakan akun admin terdaftar untuk mengelola konten website.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold text-brand-dark"
            >
              Email Admin
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@specialpangsit.id"
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-sunflower/50 text-xs text-brand-dark focus:outline-none focus:border-brand-red"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold text-brand-dark"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-sunflower/50 text-xs text-brand-dark focus:outline-none focus:border-brand-red"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-semibold text-brand-darkRed bg-brand-lightRed px-3.5 py-2.5 rounded-xl border border-brand-red/25"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 rounded-xl bg-brand-red hover:bg-brand-darkRed disabled:opacity-60 text-brand-cream text-xs font-bold shadow-redGlow transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <span>Masuk ke Dashboard</span>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-brand-sunflower/25 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-gray hover:text-brand-red transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Website Publik</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
