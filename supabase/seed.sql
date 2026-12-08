-- ============================================================================
-- Special Pangsit - Initial Seed Data (Idempotent)
-- Migrated directly from index.html & assets/js/data.js
-- Note:
--   1. Outlet WhatsApp numbers are intentionally left NULL (whatsapp_verified = false)
--      because index.html and data.js contained conflicting/unverified numbers.
--      Admin must verify and save official WhatsApp numbers via /admin/outlets.
--   2. Sample testimonials from index.html are seeded with status = 'pending'
--      so Admin can confirm and approve them before publishing.
-- ============================================================================

-- 1. Site Settings (Singleton)
insert into public.site_settings (
  singleton,
  brand_name,
  logo_path,
  logo_alt,
  hero_badge,
  hero_headline,
  hero_highlight,
  hero_description,
  hero_image_path,
  hero_image_alt,
  hero_sticker_top,
  hero_sticker_bottom,
  hero_cta_label,
  hero_cta_url,
  footer_description,
  instagram_url,
  tiktok_url,
  whatsapp_url,
  copyright_text,
  credit_text,
  seo_title,
  seo_description
)
values (
  true,
  'Special Pangsit',
  null,
  'Logo Special Pangsit',
  'Buka Setiap Hari',
  'Kecil Bentuknya',
  'Nampol Rasanya.',
  'Pangsit lembut, chili oil medok, dan pedas yang bisa kamu atur. Teman enak buat jeda di tengah hari.',
  'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=85',
  'Wonton Chili Oil',
  'COBAIN',
  'SI JAGOAN!',
  'Lihat Menu',
  '#menu',
  'Pangsit Chili Oil, Mie Jebew, dan Dimsum ayam berkualitas sejak September 2023. Resmi terdaftar NIB & bersertifikat Halal.',
  null,
  null,
  '#lokasi',
  '© 2026 Special Pangsit. Hak Cipta Dilindungi.',
  'Design Website By Aiel.',
  'Special Pangsit - Bukan Tempat Nongkrong Biasa',
  'Pangsit lembut, chili oil medok, dan pedas yang bisa kamu atur. Teman enak buat jeda di tengah hari.'
)
on conflict (singleton) do nothing;

-- 2. Announcements (Ticker)
insert into public.announcements (message, sort_order, is_active)
select v.message, v.sort_order, true
from (
  values
    ('FREE WIFI KENCANG & COLOKAN DI SETIAP MEJA', 1),
    ('BUKA SETIAP HARI 10.00 - 23.00 WIB', 2),
    ('TERSEDIA DI GOFOOD, GRABFOOD & SHOPEEFOOD', 3),
    ('DISKON KHUSUS PELAJAR & MAHASISWA', 4)
) as v(message, sort_order)
where not exists (
  select 1 from public.announcements a where a.message = v.message
);

-- 3. Promotions
insert into public.promotions (
  placement, title, description, badge, image_path, image_alt, cta_label, cta_url, is_published, sort_order
)
select v.placement, v.title, v.description, v.badge, v.image_path, v.image_alt, v.cta_label, v.cta_url, true, v.sort_order
from (
  values
    (
      'card',
      'Paket Hemat.',
      'Nonton bareng pertandingan seru makin asik dengan paket camilan dan minuman dingin mulai 25rb-an.',
      'Event Spesial',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
      'Paket Nobar',
      null::text,
      null::text,
      1
    ),
    (
      'card',
      'Cobain Dimsum Saus Mentai.',
      'Dimsum ayam padat dengan topping saus mentai bakar gurih.',
      'Menu Baru',
      'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80',
      'Dimsum Saus Mentai',
      null::text,
      null::text,
      2
    ),
    (
      'wide_banner',
      'Special Pangsit Kini Hadir di TikTok Go!',
      'Klaim voucher makan hemat langsung dari aplikasi TikTok dan nikmati berbagai menu favoritmu di outlet terdekat.',
      'Info Kolaborasi',
      null::text,
      null::text,
      'Klaim Promo',
      '#lokasi',
      3
    )
) as v(placement, title, description, badge, image_path, image_alt, cta_label, cta_url, sort_order)
where not exists (
  select 1 from public.promotions p where p.title = v.title
);

-- 4. Categories (from assets/js/data.js - can be renamed/reorganized in /admin/categories)
insert into public.categories (name, slug, description, sort_order, is_active)
values
  ('Coffee', 'coffee', 'Racikan kopi house blend & susu segar.', 1, true),
  ('Non-Coffee', 'non-coffee', 'Minuman matcha, taro, dan cokelat creamy.', 2, true),
  ('Mocktail', 'mocktail', 'Minuman buah & soda menyegarkan.', 3, true),
  ('Snack', 'snack', 'Pangsit & camilan gurih favorit.', 4, true),
  ('Ricebowl', 'ricebowl', 'Hidangan nasi hangat & lauk spesial.', 5, true)
on conflict (slug) do nothing;

-- 5. Products (exact items from assets/js/data.js)
insert into public.products (
  category_id, name, slug, short_description, description, base_price,
  image_path, image_alt, badge, variant_title, note_placeholder,
  is_variant_required, is_available, is_featured, is_active, sort_order
)
select
  c.id, v.name, v.slug, v.short_desc, v.description, v.base_price,
  v.image_path, v.name, v.badge, v.variant_title, v.note_placeholder,
  true, true, v.is_featured, true, v.sort_order
from (
  values
    ('coffee', 'Caramel Macchiato', 'caramel-macchiato', 'Espresso house blend dengan susu segar dan sirup karamel.', 'Perpaduan espresso house blend dengan susu segar creamy dan sirup karamel manis.', 20000, 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=400&q=80', 'Jagoan dapur', 'Pilih Penyajian / Sugar Level', 'Contoh: Es batu sedikit...', false, 1),
    ('non-coffee', 'Cloudy Matcha', 'cloudy-matcha', 'Matcha autentik Jepang dengan cream foam gurih.', 'Matcha autentik Jepang yang lembut dengan lapisan cream foam gurih di atasnya.', 22000, 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=400&q=80', 'Favorit', 'Pilih Penyajian / Sugar Level', 'Contoh: Gula dipisah...', false, 2),
    ('non-coffee', 'Taro Velvet Latte', 'taro-velvet-latte', 'Minuman rasa talas ungu lembut berpadu susu segar.', 'Minuman rasa talas ungu yang lembut dan manis berpadu dengan susu segar.', 19000, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=400&q=80', null, 'Pilih Penyajian / Sugar Level', 'Contoh: Es batu normal...', false, 3),
    ('non-coffee', 'Choco Hazelnut', 'choco-hazelnut', 'Cokelat premium pekat dengan aroma hazelnut panggang.', 'Cokelat premium pekat dengan aroma kacang hazelnut panggang yang nikmat.', 20000, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=400&q=80', null, 'Pilih Penyajian / Sugar Level', 'Contoh: Tanpa es batu...', false, 4),
    ('mocktail', 'Sunset Mango', 'sunset-mango', 'Sirup mangga tropis dengan soda dingin.', 'Kesegaran sirup mangga tropis berpadu dengan soda dingin dan potongan buah.', 18000, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=400&q=80', null, 'Pilih Tingkat Kesegaran', 'Contoh: Tambah irisan jeruk nipis...', false, 5),
    ('mocktail', 'Lychee Yakult', 'lychee-yakult', 'Perpaduan segar Yakult probiotik dan buah leci.', 'Perpaduan segar Yakult probiotik dengan manisnya buah leci utuh.', 18000, 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=400&q=80', null, 'Pilih Varian', 'Contoh: Es batu sedikit...', false, 6),
    ('mocktail', 'Berry Fizz', 'berry-fizz', 'Sensasi asam manis buah beri merah dengan soda.', 'Sensasi asam manis buah beri merah dengan soda menyegarkan.', 19000, 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=400&q=80', null, 'Pilih Varian', 'Contoh: Tanpa daun mint...', false, 7),
    ('snack', 'Pangsit Chili Oil', 'pangsit-chili-oil', 'Lembut. Gurih. Pedasnya pas.', '6 pcs pangsit ayam rebus lembut dengan siraman chili oil autentik & bawang goreng.', 15000, 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=400&q=80', 'Jagoan dapur', 'Pilih Varian / Level Pedas', 'Contoh: Daun bawang dipisah...', true, 8),
    ('ricebowl', 'Beef Blackpepper', 'beef-blackpepper', 'Daging sapi empuk dengan saus lada hitam di atas nasi hangat.', 'Irisan daging sapi empuk dimasak dengan saus lada hitam gurih di atas nasi hangat.', 25000, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80', 'Jagoan dapur', 'Pilih Varian / Level Pedas', 'Contoh: Telur matang sempurna...', false, 9),
    ('snack', 'French Fries', 'french-fries', 'Kentang goreng renyah di luar lembut di dalam.', 'Kentang goreng renyah di luar lembut di dalam dengan bumbu gurih spesial.', 15000, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=400&q=80', null, 'Pilih Bumbu Tabur', 'Contoh: Saus sambal dipisah...', false, 10)
) as v(cat_slug, name, slug, short_desc, description, base_price, image_path, badge, variant_title, note_placeholder, is_featured, sort_order)
join public.categories c on c.slug = v.cat_slug
on conflict (slug) do nothing;

-- 6. Product Variants (exact variants from assets/js/data.js)
insert into public.product_variants (product_id, name, price_adjustment, is_default, is_active, sort_order)
select p.id, v.variant_name, 0, (v.sort_order = 1), true, v.sort_order
from (
  values
    ('caramel-macchiato', 'Normal Sugar', 1),
    ('caramel-macchiato', 'Less Sugar', 2),
    ('caramel-macchiato', 'Extra Shot', 3),
    ('caramel-macchiato', 'Oat Milk', 4),
    ('cloudy-matcha', 'Original', 1),
    ('cloudy-matcha', 'Less Sugar', 2),
    ('cloudy-matcha', 'No Ice', 3),
    ('cloudy-matcha', 'Extra Creamy', 4),
    ('taro-velvet-latte', 'Original', 1),
    ('taro-velvet-latte', 'Less Sugar', 2),
    ('taro-velvet-latte', 'Less Ice', 3),
    ('taro-velvet-latte', 'Extra Milk', 4),
    ('choco-hazelnut', 'Iced Original', 1),
    ('choco-hazelnut', 'Hot Original', 2),
    ('choco-hazelnut', 'Less Sugar', 3),
    ('choco-hazelnut', 'Extra Choco', 4),
    ('sunset-mango', 'Original Soda', 1),
    ('sunset-mango', 'Less Sweet', 2),
    ('sunset-mango', 'Extra Ice', 3),
    ('sunset-mango', 'Sparkling Lime', 4),
    ('lychee-yakult', 'Original', 1),
    ('lychee-yakult', 'Less Sweet', 2),
    ('lychee-yakult', 'Extra Lychee', 3),
    ('lychee-yakult', 'Less Ice', 4),
    ('berry-fizz', 'Original', 1),
    ('berry-fizz', 'Less Sweet', 2),
    ('berry-fizz', 'Extra Berry', 3),
    ('berry-fizz', 'Less Ice', 4),
    ('pangsit-chili-oil', 'Original', 1),
    ('pangsit-chili-oil', 'Pedas Level 1', 2),
    ('pangsit-chili-oil', 'Pedas Level 2', 3),
    ('pangsit-chili-oil', 'Pedas Level 3', 4),
    ('beef-blackpepper', 'Original', 1),
    ('beef-blackpepper', 'Pedas Level 1', 2),
    ('beef-blackpepper', 'Pedas Level 2', 3),
    ('beef-blackpepper', 'Pedas Level 3', 4),
    ('french-fries', 'Original Salt', 1),
    ('french-fries', 'Balado Pedas', 2),
    ('french-fries', 'Keju Manis', 3),
    ('french-fries', 'BBQ', 4)
) as v(product_slug, variant_name, sort_order)
join public.products p on p.slug = v.product_slug
where not exists (
  select 1 from public.product_variants pv
  where pv.product_id = p.id and pv.name = v.variant_name
);

-- 7. Product Toppings (exact toppings from assets/js/data.js)
insert into public.product_toppings (product_id, name, additional_price, is_active, sort_order)
select p.id, v.topping_name, v.price, true, v.sort_order
from (
  values
    ('caramel-macchiato', 'Extra Espresso Shot', 4000, 1),
    ('caramel-macchiato', 'Caramel Drizzle', 3000, 2),
    ('caramel-macchiato', 'Whipped Cream', 3000, 3),
    ('cloudy-matcha', 'Extra Cream Foam', 3000, 1),
    ('cloudy-matcha', 'Brown Sugar Boba', 3000, 2),
    ('cloudy-matcha', 'Cheese Foam', 4000, 3),
    ('taro-velvet-latte', 'Cheese Foam', 4000, 1),
    ('taro-velvet-latte', 'Oreo Crumbs', 3000, 2),
    ('choco-hazelnut', 'Choco Chips', 3000, 1),
    ('choco-hazelnut', 'Cheese Foam', 4000, 2),
    ('sunset-mango', 'Nata de Coco', 3000, 1),
    ('sunset-mango', 'Popping Boba Mango', 3000, 2),
    ('lychee-yakult', 'Buah Leci (2 pcs)', 3000, 1),
    ('lychee-yakult', 'Nata de Coco', 3000, 2),
    ('berry-fizz', 'Jelly Berry', 3000, 1),
    ('berry-fizz', 'Nata de Coco', 3000, 2),
    ('pangsit-chili-oil', 'Extra Chili Oil', 2000, 1),
    ('pangsit-chili-oil', 'Cheese Slice', 3000, 2),
    ('pangsit-chili-oil', 'Pangsit Goreng Kriuk', 3000, 3),
    ('beef-blackpepper', 'Telur Mata Sapi', 4000, 1),
    ('beef-blackpepper', 'Extra Saus Blackpepper', 3000, 2),
    ('beef-blackpepper', 'Pangsit Goreng Kriuk', 3000, 3),
    ('french-fries', 'Saus Keju Melted', 3000, 1),
    ('french-fries', 'Extra Chili Oil', 2000, 2)
) as v(product_slug, topping_name, price, sort_order)
join public.products p on p.slug = v.product_slug
where not exists (
  select 1 from public.product_toppings pt
  where pt.product_id = p.id and pt.name = v.topping_name
);

-- 8. Gallery Items (exact slides from assets/js/data.js)
insert into public.gallery_items (title, tag, caption, image_path, image_alt, sort_order, is_active)
select v.title, v.tag, null, v.image_path, v.title, v.sort_order, true
from (
  values
    ('Warm Wooden Bar & Coffee Station', 'Interior', 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80', 1),
    ('Area Nongkrong & Work From Cafe', 'Cozy Space', 'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=1200&q=80', 2),
    ('Manual Brew & Espresso Racikan Barista', 'Coffee Bar', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80', 3),
    ('Suasana Malam Hangat Bersama Sahabat', 'Ambience', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80', 4)
) as v(title, tag, image_path, sort_order)
where not exists (
  select 1 from public.gallery_items g where g.title = v.title
);

-- 9. Outlets (WhatsApp intentionally unverified until Admin confirms official numbers)
insert into public.outlets (
  name, slug, address, whatsapp_number, whatsapp_verified, opening_hours, maps_url, is_active, sort_order
)
values
  (
    'Outlet Kuningan',
    'kuningan',
    'Samping apotek K24, Jl. Jend. Sudirman, Winduhaji, Kec. Kuningan, Kabupaten Kuningan, Jawa Barat 45516',
    null,
    false,
    'Setiap Hari: 10.00 – 23.00 WIB',
    'https://maps.app.goo.gl/2aXFd4NJfdLj3s9T7',
    true,
    1
  ),
  (
    'Outlet Ciawigebang',
    'ciawigebang',
    'Ciawigebang, Kabupaten Kuningan, Jawa Barat',
    null,
    false,
    'Setiap Hari: 10.00 – 23.00 WIB',
    null,
    true,
    2
  )
on conflict (slug) do nothing;

-- 10. Sample Reviews from index.html (seeded as 'pending' for owner verification)
insert into public.reviews (
  outlet_id, customer_name, customer_label, message, rating, status, is_featured
)
select
  o.id,
  v.customer_name,
  'Pelanggan Reguler',
  v.message,
  5,
  'pending',
  false
from (
  values
    ('kuningan', 'Aulia Rahma', 'Pangsit Chili Oil-nya enak banget! Kulitnya lembut, isian ayamnya kerasa padat, dan chili oil-nya wangi banget. Cocok buat cemilan maupun makan berat.'),
    ('kuningan', 'Dimas Pratama', 'Mie Jebew-nya pedas gurih nagih! Pesan lewat website ini praktis banget, tinggal klik menu dan topping langsung otomatis jadi draf chat di WhatsApp.'),
    ('ciawigebang', 'Nadia Salsabila', 'Sudah berlangganan paket reseller pangsit frozen dan dimsum. Pelanggan saya suka karena sudah bersertifikat Halal, NIB jelas, dan rasanya konsisten.')
) as v(outlet_slug, customer_name, message)
left join public.outlets o on o.slug = v.outlet_slug
where not exists (
  select 1 from public.reviews r where r.customer_name = v.customer_name and r.message = v.message
);
