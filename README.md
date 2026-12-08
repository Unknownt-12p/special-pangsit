# Special Pangsit — Website Publik & Admin Dashboard

Aplikasi web full-stack **Special Pangsit** yang dibangun menggunakan **Next.js 16 (App Router + TypeScript)**, **Tailwind CSS v4**, dan **Supabase (PostgreSQL, Auth, Storage, & Row Level Security)**.

Website ini terdiri dari dua area utama:
1. **Website Publik (`/`)**: Landing page profil usaha, promo, katalog menu dinamis dengan filter & modal kustomisasi varian/topping, galeri carousel, testimoni pelanggan, informasi outlet, formulir ulasan, serta keranjang belanja (`localStorage`) yang menyusun pesan pesanan otomatis ke WhatsApp outlet tujuan.
2. **Admin Dashboard (`/admin`)**: Panel pengelolaan terproteksi untuk mengatur seluruh konten website (kategori, produk, varian, topping, promo, ticker info, galeri, moderasi ulasan, outlet + link platform, dan pengaturan website) secara dinamis tanpa mengubah kode.

---

## Daftar Isi

- [1. Tech Stack](#1-tech-stack)
- [2. Struktur Folder Proyek](#2-struktur-folder-proyek)
- [3. Prasyarat](#3-prasyarat)
- [4. Panduan Menjalankan di Laptop Masing-Masing](#4-panduan-menjalankan-di-laptop-masing-masing)
  - [4.1 Clone Repository & Install Dependencies](#41-clone-repository--install-dependencies)
  - [4.2 Setup Database & Storage Supabase](#42-setup-database--storage-supabase)
  - [4.3 Setup Environment Variables (`.env.local`)](#43-setup-environment-variables-envlocal)
  - [4.4 Cara Membuat Akun Admin](#44-cara-membuat-akun-admin)
  - [4.5 Menjalankan Aplikasi](#45-menjalankan-aplikasi)
- [5. Arsitektur & Mekanisme Sistem](#5-arsitektur--mekanisme-sistem)
  - [5.1 Autentikasi, Proteksi Route, & RLS](#51-autentikasi-proteksi-route--rls)
  - [5.2 Mekanisme CRUD, Validasi, & Cache Revalidation](#52-mekanisme-crud-validasi--cache-revalidation)
  - [5.3 Mekanisme Upload & Pembersihan Gambar (Supabase Storage)](#53-mekanisme-upload--pembersihan-gambar-supabase-storage)
  - [5.4 Mekanisme Keranjang & Checkout WhatsApp](#54-mekanisme-keranjang--checkout-whatsapp)
  - [5.5 Mekanisme Ulasan & Moderasi](#55-mekanisme-ulasan--moderasi)
- [6. Daftar Fitur Dashboard Admin](#6-daftar-fitur-dashboard-admin)
- [7. Pengujian & Pemeriksaan Kualitas Kode](#7-pengujian--pemeriksaan-kualitas-kode)
- [8. Checklist Verifikasi Data Bisnis Sebelum Go-Live](#8-checklist-verifikasi-data-bisnis-sebelum-go-live)
- [9. Troubleshooting Umum](#9-troubleshooting-umum)
- [10. Aturan Kerja Tim di GitHub](#10-aturan-kerja-tim-di-gitHub)

---

## 1. Tech Stack

- **Framework**: Next.js `16.5.1` (App Router, Server Components, Server Actions, `cacheComponents`)
- **Bahasa**: TypeScript (`strict: true`)
- **UI & Styling**: React `19.3.1`, Tailwind CSS v4 (`@tailwindcss/turbopack`), Lucide React (`lucide-react`)
- **Database, Auth, & Storage**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **Validasi**: Zod (`zod`)
- **Unit Testing**: Vitest (`vitest`)

---

## 2. Struktur Folder Proyek

```text
special-pangsit/
├── app/
│   ├── (public)/
│   │   └── page.tsx                    # Landing page publik (Server Component + Suspense)
│   ├── admin/
│   │   ├── login/page.tsx              # Halaman login admin (/admin/login)
│   │   └── (protected)/                # Area admin terproteksi (cek role admin di server)
│   │       ├── layout.tsx              # Guard autentikasi & shell sidebar/topbar admin
│   │       ├── page.tsx                # Dashboard overview (statistik real-time DB)
│   │       ├── categories/page.tsx     # CRUD Kategori
│   │       ├── products/               # Daftar, tambah (/new), & edit (/[id]/edit) produk + varian/topping
│   │       ├── promotions/page.tsx     # CRUD Promo & Banner
│   │       ├── announcements/page.tsx  # CRUD Ticker Informasi
│   │       ├── gallery/page.tsx        # CRUD Galeri Foto
│   │       ├── reviews/page.tsx        # Moderasi Ulasan Pelanggan
│   │       ├── outlets/page.tsx        # CRUD Outlet, WA Verification, & Link Platform
│   │       └── settings/page.tsx       # Pengaturan Brand, Hero, Footer, Sosial, & SEO
│   ├── globals.css                     # Palet warna & custom CSS (marquee, hero-glow, scrollbar)
│   ├── layout.tsx                      # Root layout & Google Fonts (Inter + Plus Jakarta Sans)
│   ├── robots.ts                       # Konfigurasi robots.txt (/admin di-disallow)
│   └── sitemap.ts                      # Sitemap otomatis
├── components/
│   ├── public/                         # Navbar, Hero, Ticker, Promo, Menu, Modal, Galeri, Ulasan, Lokasi, Footer, CartDrawer
│   ├── admin/                          # AdminShell, ImageUploader, ToastProvider, ConfirmDialog, CRUD Managers
│   └── shared/BrandLogoMark.tsx        # Logo dengan fallback inisial otomatis
├── lib/
│   ├── supabase/
│   │   ├── env.ts                      # Pembaca & normalizer URL/Key Supabase
│   │   ├── client.ts                   # Browser Supabase client
│   │   ├── server.ts                   # Server Supabase client berbasis cookie SSR
│   │   ├── public.ts                   # Cookie-less client untuk query publik ('use cache')
│   │   ├── auth.ts                     # getCurrentAdmin, requireAdminPage, requireAdminAction
│   │   └── storage.ts                  # Resolve URL gambar & hapus file Storage tak terpakai
│   ├── queries/
│   │   ├── public.ts                   # Query publik ter-cache (cacheLife + cacheTag)
│   │   └── admin.ts                    # Query data dashboard admin
│   ├── actions/                        # Server Actions semua modul CRUD + login/logout + upload
│   ├── validations/schemas.ts          # Skema validasi Zod untuk semua form & mutasi
│   ├── constants/defaults.ts           # Fallback default pengaturan website
│   └── utils/                          # format.ts, pricing.ts, whatsapp.ts
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql     # 12 tabel, trigger, index, RLS, is_admin(), & 4 Storage buckets
│   │   └── 0002_grants_fix.sql         # Grant hak akses schema/tabel untuk anon & authenticated
│   └── seed.sql                        # Data awal idempoten (menu, kategori, promo, galeri, outlet)
├── types/database.ts                   # Definisi tipe TypeScript seluruh entitas & cart
├── tests/core.test.ts                  # Unit tests (kalkulasi harga, WhatsApp URL, format, Zod)
├── proxy.ts                            # Next.js 16 session refresh & proteksi awal /admin
├── .env.example                        # Template environment variables
└── next.config.ts                      # Konfigurasi Next.js, remote image patterns, & batas upload 6 MB
```

---

## 3. Prasyarat

Pastikan setiap laptop anggota kelompok sudah terpasang:
1. **Node.js versi 20 atau lebih baru** (cek dengan `node -v`).
2. **npm** (otomatis terpasang bersama Node.js, cek dengan `npm -v`).
3. **Git** (cek dengan `git --version`).
4. **Akun Supabase** ([https://supabase.com](https://supabase.com)).

> **Catatan kerja tim:** Kelompok dapat memilih menggunakan **1 project Supabase bersama** (cukup bagikan `.env.local` secara privat di luar GitHub, lalu buatkan akun admin masing-masing di Auth), **atau** masing-masing membuat project Supabase sendiri dengan menjalankan file SQL di folder `supabase/`.

---

## 4. Panduan Menjalankan di Laptop Masing-Masing

### 4.1 Clone Repository & Install Dependencies

```bash
git clone <URL_REPOSITORY_GITHUB>
cd <NAMA_FOLDER_REPO>
npm install
```

*(Jika di dalam repository masih ada folder induk, pastikan Anda berada di folder yang berisi `package.json`, yaitu `special-pangsit`.)*

---

### 4.2 Setup Database & Storage Supabase

> Lewati langkah 1–3 bagian ini jika kelompok sudah sepakat memakai 1 database Supabase bersama yang sudah di-migrate.

1. Masuk ke [Supabase Dashboard](https://supabase.com/dashboard) → buat **New Project** (atau pilih project tim).
2. Buka menu **SQL Editor → New Query**.
3. Jalankan file SQL berikut **secara berurutan**:
   - **Pertama**: Salin seluruh isi `supabase/migrations/0001_initial_schema.sql` → klik **Run**.
   - **Kedua**: Salin seluruh isi `supabase/migrations/0002_grants_fix.sql` → klik **Run** *(memastikan role `anon` dan `authenticated` memiliki izin akses tabel sesuai RLS)*.
   - **Ketiga**: Salin seluruh isi `supabase/seed.sql` → klik **Run** *(mengisi data awal: pengaturan website, ticker, promo, 5 kategori, 10 menu beserta varian & topping, 4 foto galeri, 2 outlet, dan 3 ulasan contoh berstatus `pending`)*.

Setelah dijalankan, pastikan:
- Di **Table Editor** muncul **12 tabel**: `profiles`, `categories`, `products`, `product_variants`, `product_toppings`, `promotions`, `announcements`, `gallery_items`, `outlets`, `outlet_platform_links`, `reviews`, `site_settings`.
- Di **Storage → Buckets** muncul **4 bucket**: `menu-images`, `promotion-images`, `gallery-images`, dan `site-assets`.

---

### 4.3 Setup Environment Variables (`.env.local`)

1. Di root folder `special-pangsit`, salin `.env.example` menjadi `.env.local`:
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env.local
     ```
   - **macOS / Linux / Git Bash:**
     ```bash
     cp .env.example .env.local
     ```

2. Buka **Supabase Dashboard → Project Settings → API** (atau **Connect / Data API**), lalu isi `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxxx
   SUPABASE_SERVICE_ROLE_KEY=
   ```

> **PENTING:**
> - Isi `NEXT_PUBLIC_SUPABASE_URL` **hanya dengan Project URL** (`https://<project-id>.supabase.co`), **JANGAN** menyertakan akhiran `/rest/v1/` atau `/auth/v1/`.
> - Gunakan **Publishable Key** (atau **anon public key**). Biarkan `SUPABASE_SERVICE_ROLE_KEY` kosong di laptop lokal dan **jangan pernah** menaruhnya di file client atau commit ke GitHub.
> - File `.env.local` otomatis diabaikan oleh `.gitignore`.

---

### 4.4 Cara Membuat Akun Admin

Aplikasi sengaja **tidak menyediakan halaman register publik** demi keamanan. Setiap anggota kelompok yang ingin masuk ke `/admin` harus didaftarkan melalui Supabase:

1. Buka **Supabase Dashboard → Authentication → Users**.
2. Klik **Add user → Create new user**.
3. Isi **Email** dan **Password** yang diinginkan.
4. **WAJIB centang `Auto Confirm User`** agar akun langsung aktif tanpa verifikasi email manual, lalu klik **Create user**.
5. Pada tabel Users, salin **User UID** (kolom `UID`, contoh: `a1b2c3d4-e5f6-...`).
6. Buka **SQL Editor → New Query**, jalankan perintah berikut (ganti `<USER_UID>` dan nama anggota):
   ```sql
   insert into public.profiles (id, full_name, role)
   values ('<USER_UID>', 'Nama Anggota Admin', 'admin')
   on conflict (id) do update
   set role = 'admin', full_name = excluded.full_name;
   ```
7. Selesai! Akun tersebut sekarang memiliki `role = 'admin'` dan dapat login di `/admin/login`.

---

### 4.5 Menjalankan Aplikasi

```bash
npm run dev
```

Jika Anda baru saja membuat atau mengubah `.env.local`, **restart** server dev (`Ctrl+C`, lalu `npm run dev` lagi).

Akses melalui browser:
- **Website Publik**: [http://localhost:3000](http://localhost:3000)
- **Login Admin**: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Dashboard Admin**: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 5. Arsitektur & Mekanisme Sistem

### 5.1 Autentikasi, Proteksi Route, & RLS

1. **Refresh Session (`proxy.ts`)**:
   Setiap request ke `/admin/*` melewati `proxy.ts` (konvensi pengganti `middleware.ts` di Next.js 16) untuk menyegarkan cookie session Supabase Auth dan mengarahkan pengunjung yang belum login ke `/admin/login`.
2. **Verifikasi Server-Side (`lib/supabase/auth.ts`)**:
   - `app/admin/(protected)/layout.tsx` memanggil `requireAdminPage()`.
   - Setiap Server Action admin memanggil `requireAdminAction()`.
   - Kedua helper memverifikasi `supabase.auth.getUser()` **dan** memastikan baris pengguna di `public.profiles` memiliki `role = 'admin'`. Jika tidak, akses ditolak di sisi server.
3. **Row Level Security (`0001_initial_schema.sql` & `0002_grants_fix.sql`)**:
   - Pengunjung anonim (`anon`) hanya bisa **membaca (`SELECT`)** record aktif/terbit/approved dan **mengirim (`INSERT`)** ulasan baru dengan syarat ketat `status = 'pending'` serta `is_featured = false`.
   - Operasi `INSERT`/`UPDATE`/`DELETE` konten dan Storage hanya diizinkan jika `public.is_admin()` (`SECURITY DEFINER`) bernilai `true`.
   - Tabel `profiles` tidak dapat dibaca oleh `anon` dan `role` tidak bisa diubah oleh user biasa.

### 5.2 Mekanisme CRUD, Validasi, & Cache Revalidation

Seluruh operasi CRUD admin mengikuti alur berikut:

```text
Form Admin (Client Component)
   │
   ▼ memanggil Server Action (lib/actions/*.ts)
1. requireAdminAction()      → Verifikasi user login + role='admin' di server
2. Zod safeParse(input)      → Validasi tipe, panjang, harga integer, & URL aman
3. Supabase Query/Mutation   → Simpan/ubah/hapus ke PostgreSQL (dicek ulang oleh RLS)
4. updateTag(...)            → Menghapus cache Next.js secara langsung
   & revalidatePath('/')     → Memastikan website publik langsung sinkron
   │
   ▼ mengembalikan ActionResult { ok, message, data? }
UI Admin menampilkan Toast notifikasi & memperbarui state daftar
```

Di sisi website publik (`lib/queries/public.ts`), seluruh query menggunakan client tanpa cookie (`createPublicSupabaseClient`) yang dibungkus directive `'use cache'`, `cacheLife(...)`, dan `cacheTag(...)` (`site-settings`, `announcements`, `promotions`, `categories`, `products`, `gallery`, `reviews`, `outlets`) sehingga halaman publik sangat cepat sekaligus langsung diperbarui begitu admin menyimpan perubahan.

### 5.3 Mekanisme Upload & Pembersihan Gambar (Supabase Storage)

- Komponen `components/admin/ImageUploader.tsx` memvalidasi file di browser maupun di server (`lib/actions/storage.ts`):
  - **Format diizinkan**: JPEG, PNG, WebP.
  - **Ukuran maksimal**: 5 MB (`bodySizeLimit: '6mb'` dikonfigurasi di `next.config.ts`).
- File diunggah dengan nama unik (`<folder>/<timestamp>-<uuid>.<ext>`) ke bucket sesuai modul:
  - Produk → `menu-images`
  - Promo → `promotion-images`
  - Galeri → `gallery-images`
  - Logo / Hero / OG Image → `site-assets`
- Database hanya menyimpan **storage path** (misalnya `products/173...-uuid.webp`), lalu `resolveMediaUrl()` membentuk URL publiknya saat render (tetap kompatibel jika record lama berisi URL `https://...`).
- Saat admin **mengganti gambar** atau **menghapus record**, `deleteUnusedStorageFile()` mengecek apakah path gambar lama masih dipakai oleh baris lain; jika tidak ada referensi tersisa, file lama otomatis dihapus dari Supabase Storage.

### 5.4 Mekanisme Keranjang & Checkout WhatsApp

- State keranjang dikelola oleh `components/public/PublicStorefront.tsx` menggunakan `useSyncExternalStore` yang tersinkronisasi dengan `localStorage` (`special_pangsit_cart_v1`).
- Setiap kali halaman dimuat, item di `localStorage` **direkonsiliasi ulang** terhadap daftar produk aktif dari Supabase (jika suatu produk dihapus atau stoknya diubah menjadi habis oleh admin, item tersebut otomatis tidak bisa di-checkout dengan harga lama).
- Perhitungan harga menggunakan integer Rupiah (`lib/utils/pricing.ts`):
  `subtotal = (base_price + variant.price_adjustment + sum(topping.additional_price)) × quantity`
- Saat checkout (`lib/utils/whatsapp.ts`):
  - Website **tidak memproses pembayaran**; tombol checkout menyusun ringkasan pesanan terformat (outlet, nama pemesan, pengambilan `Takeaway / Dine In / Delivery`, metode bayar `QRIS / Tunai (Cash) / Transfer Bank`, detail varian/topping/catatan, total) lalu membuka `https://wa.me/<nomor>?text=...`.
  - Nomor WhatsApp diambil dari outlet aktif yang dipilih. Jika `whatsapp_verified = false` atau nomor kosong, tombol checkout otomatis nonaktif dengan peringatan jelas.

### 5.5 Mekanisme Ulasan & Moderasi

- Formulir ulasan di Footer (`components/public/Footer.tsx`) mengirimkan data ke `submitPublicReviewAction` yang memvalidasi panjang nama (2–80), pesan (5–500), rating (1–5), dan field **honeypot** tersembunyi (`website_url`) untuk menahan bot spam dasar.
- Server Action selalu memaksa `status = 'pending'` dan `is_featured = false` (tidak pernah menerima status dari input client).
- Ulasan hanya muncul di section **Kata Mereka** setelah disetujui oleh admin di `/admin/reviews`.

---

## 6. Daftar Fitur Dashboard Admin

| Route | Modul | Kemampuan |
| --- | --- | --- |
| `/admin` | Overview | Statistik real-time (produk aktif, kategori aktif, promo terbit, ulasan pending, outlet aktif) + checklist verifikasi data. |
| `/admin/categories` | Kategori | Tambah, edit, cari, urutkan, aktif/nonaktif, & hapus (dicegah jika masih dipakai produk). |
| `/admin/products` | Daftar Produk | Cari produk, filter kategori, toggle status aktif/stok habis, hapus permanen + bersihkan gambar. |
| `/admin/products/new` | Tambah Produk | Form detail produk, harga Rupiah integer, flag unggulan/varian wajib, upload foto ke `menu-images`. |
| `/admin/products/[id]/edit` | Edit Produk | Edit detail produk + CRUD **Varian Produk** (default & penyesuaian harga) + CRUD **Extra Topping**. |
| `/admin/promotions` | Promo & Update | CRUD promo placement `card` & `wide_banner`, upload foto ke `promotion-images`, jadwal mulai/berakhir, status draft/terbit. |
| `/admin/announcements` | Ticker Info | CRUD pesan pita berjalan merah + urutan + toggle aktif. |
| `/admin/gallery` | Galeri | CRUD item galeri + upload foto ke `gallery-images` + tag & caption. |
| `/admin/reviews` | Moderasi Ulasan | Filter (`Semua`, `Pending`, `Disetujui`, `Ditolak`), setujui, tolak, tandai unggulan, & hapus. |
| `/admin/outlets` | Outlet & Platform | CRUD outlet, normalisasi nomor WA (`08xxx` → `628xxx`), centang verifikasi WA resmi, & CRUD link platform (GoFood, GrabFood, ShopeeFood, dll). |
| `/admin/settings` | Pengaturan Website | Kelola nama brand, upload logo/hero/OG image (`site-assets`), teks hero, deskripsi footer, URL medsos, copyright, & metadata SEO. |

---

## 7. Pengujian & Pemeriksaan Kualitas Kode

Jalankan perintah berikut sebelum melakukan push atau demo:

```bash
# 1. Jalankan seluruh unit tests (pricing, WhatsApp URL builder, format, & validasi Zod)
npm test

# 2. Pemeriksaan tipe TypeScript
npm run typecheck

# 3. Pemeriksaan ESLint
npm run lint

# 4. Uji build produksi Next.js
npm run build
```

---

## 8. Checklist Verifikasi Data Bisnis Sebelum Go-Live

Seed data (`supabase/seed.sql`) hanya memigrasikan data dari HTML & JS acuan lama tanpa mengarang data baru. Sebelum website dipresentasikan atau dipublikasikan, admin wajib mengecek di `/admin`:

1. **Verifikasi Nomor WhatsApp Outlet (`/admin/outlets`)**:
   - File acuan lama memiliki dua nomor berbeda untuk Outlet Kuningan (`0812-3456-7890` vs `08996293084`). Seed sengaja membiarkan nomor WA kosong (`whatsapp_verified = false`).
   - Masukkan nomor resmi Outlet Kuningan & Outlet Ciawigebang, lalu centang *"Saya konfirmasi nomor WhatsApp ini resmi & aktif"*.
2. **Sesuaikan Kategori & Menu (`/admin/categories` & `/admin/products`)**:
   - Seed membawa 5 kategori (`Coffee`, `Non-Coffee`, `Mocktail`, `Snack`, `Ricebowl`) dan 10 produk dari `assets/js/data.js`. Sesuaikan kategori/menu (misal *Pangsit/Wonton*, *Mie Jebew*, *Dimsum*, *Minuman*) dan harga sesuai menu usaha terbaru.
3. **Lengkapi Tautan Platform & Maps (`/admin/outlets`)**:
   - Tambahkan tautan resmi GoFood, GrabFood, ShopeeFood per outlet serta tautan Google Maps Outlet Ciawigebang.
4. **Moderasi Ulasan Contoh (`/admin/reviews`)**:
   - 3 testimoni dari HTML lama masuk sebagai `pending`. Setujui ulasan yang asli atau hapus jika hanya contoh.
5. **Unggah Logo & Aset Merek (`/admin/settings`)**:
   - Unggah logo resmi perusahaan dan gambar hero/OG ke bucket `site-assets`.

---

## 9. Troubleshooting Umum

- **Muncul error `"Email atau password salah"` padahal akun sudah dibuat:**
  1. Pastikan `NEXT_PUBLIC_SUPABASE_URL` di `.env.local` **tidak** berakhiran `/rest/v1/` (harus `https://<project-id>.supabase.co`).
  2. Pastikan di **Authentication → Users** kolom **Email Confirmed** akun sudah aktif (centang *Auto Confirm User* saat membuat user).
  3. Restart `npm run dev` setelah mengubah `.env.local`.
- **Muncul error `"Akun ini tidak memiliki hak akses admin"`:**
  User sudah ada di `auth.users`, tetapi belum memiliki baris di `public.profiles` dengan `role = 'admin'`. Jalankan query `insert into public.profiles ...` pada [Bagian 4.4](#44-cara-membuat-akun-admin).
- **Data website kosong / error `permission denied for table ...` (`42501`):**
  Pastikan `supabase/migrations/0002_grants_fix.sql` sudah dijalankan di Supabase **SQL Editor**.
- **Perubahan `.env.local` tidak berefek:**
  Next.js membaca env saat server dimulai. Hentikan proses (`Ctrl+C`) lalu jalankan `npm run dev` kembali.

---

## 10. Aturan Kerja Tim di GitHub

- **Jangan pernah commit `.env.local`** atau membagikan `SUPABASE_SERVICE_ROLE_KEY` ke repository.
- Selalu jalankan `git pull` sebelum mulai mengerjakan fitur baru.
- Sebelum membuat Pull Request / `git push`, pastikan keempat perintah lolos tanpa error:
  ```bash
  npm test && npm run typecheck && npm run lint && npm run build
  ```
- Untuk deployment produksi (misalnya **Vercel**), atur Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`) di pengaturan project Vercel serta tambahkan domain produksi ke **Authentication → URL Configuration** di Supabase Dashboard.
