-- ============================================================
-- SEED VERİSİ — Test için örnek kayıtlar
-- Supabase SQL Editor'de schema.sql'den SONRA çalıştırın
-- ⚠️  user_id değerini kendi UUID'inizle değiştirin
-- ============================================================

-- Örnek kullanıcı UUID (auth.users'dan kopyalayın)
DO $$
DECLARE
  test_user_id uuid := 'BURAYA_KULLANICI_UUID_YAZIN';  -- Değiştirin!
BEGIN

-- Profil güncelle
UPDATE public.profiles SET
  ad_soyad = 'Ahmet Yılmaz',
  telefon  = '+905321234567',
  sehir    = 'Adana'
WHERE id = test_user_id;

-- Bahçeler
INSERT INTO public.bahceler (user_id, ad, konum, alan_m2, urun_tipi, notlar, qr_kod) VALUES
  (test_user_id, 'Kuzey Tarla',    'Adana, Seyhan',   5000,  'Domates', 'Sulama sistemi mevcut', 'bahce_kuzey_001'),
  (test_user_id, 'Güney Bahçesi',  'Adana, Yüreğir',  2500,  'Biber',   'Sera koruma altında',  'bahce_guney_002'),
  (test_user_id, 'Meyve Bahçesi',  'Adana, Çukurova', 8000,  'Elma',    'Damla sulama var',     'bahce_meyve_003');

-- Bitkiler
WITH bahce_ids AS (SELECT id, ad FROM public.bahceler WHERE user_id = test_user_id)
INSERT INTO public.bitkiler (bahce_id, user_id, ad, tur, ekim_tarihi, hasat_tarihi, durum) VALUES
  ((SELECT id FROM bahce_ids WHERE ad = 'Kuzey Tarla'), test_user_id,   'Domates A', 'Cherry', '2026-03-01', '2026-06-15', 'saglikli'),
  ((SELECT id FROM bahce_ids WHERE ad = 'Kuzey Tarla'), test_user_id,   'Domates B', 'Salkım', '2026-03-01', '2026-06-20', 'hasta'),
  ((SELECT id FROM bahce_ids WHERE ad = 'Kuzey Tarla'), test_user_id,   'Domates C', 'Salkım', '2026-03-05', '2026-06-25', 'saglikli'),
  ((SELECT id FROM bahce_ids WHERE ad = 'Güney Bahçesi'), test_user_id, 'Biber 1',   'Kırmızı', '2026-03-10', '2026-07-01', 'hasat_bekleniyor'),
  ((SELECT id FROM bahce_ids WHERE ad = 'Güney Bahçesi'), test_user_id, 'Biber 2',   'Yeşil',   '2026-03-10', '2026-07-01', 'saglikli'),
  ((SELECT id FROM bahce_ids WHERE ad = 'Meyve Bahçesi'), test_user_id, 'Elma A',    'Granny Smith', '2025-11-01', '2026-09-01', 'saglikli'),
  ((SELECT id FROM bahce_ids WHERE ad = 'Meyve Bahçesi'), test_user_id, 'Elma B',    'Fuji',   '2025-11-01', '2026-09-15', 'saglikli');

-- Operasyonlar
WITH bahce_ids AS (SELECT id, ad FROM public.bahceler WHERE user_id = test_user_id)
INSERT INTO public.operasyonlar (bahce_id, user_id, tip, tarih, notlar, maliyet, tamamlandi) VALUES
  ((SELECT id FROM bahce_ids WHERE ad = 'Kuzey Tarla'), test_user_id,   'sulama',    '2026-04-01', '2 saat sulama', 0, true),
  ((SELECT id FROM bahce_ids WHERE ad = 'Kuzey Tarla'), test_user_id,   'ilaclama',  '2026-04-05', 'Yaprak bitlerine karşı', 250, true),
  ((SELECT id FROM bahce_ids WHERE ad = 'Kuzey Tarla'), test_user_id,   'gübreleme', '2026-04-10', 'Azot gübresi', 180, false),
  ((SELECT id FROM bahce_ids WHERE ad = 'Güney Bahçesi'), test_user_id, 'sulama',    '2026-04-08', NULL, 0, false),
  ((SELECT id FROM bahce_ids WHERE ad = 'Meyve Bahçesi'), test_user_id, 'budama',    '2026-04-12', 'Kış budaması', 500, true);

-- Harcamalar
WITH bahce_ids AS (SELECT id, ad FROM public.bahceler WHERE user_id = test_user_id)
INSERT INTO public.harcamalar (user_id, bahce_id, kategori, miktar, tarih, aciklama) VALUES
  (test_user_id, (SELECT id FROM bahce_ids WHERE ad = 'Kuzey Tarla'), 'tohum',    350,  '2026-03-01', 'Cherry domates tohumu'),
  (test_user_id, (SELECT id FROM bahce_ids WHERE ad = 'Kuzey Tarla'), 'gübre',    420,  '2026-03-15', 'Organik gübre'),
  (test_user_id, (SELECT id FROM bahce_ids WHERE ad = 'Kuzey Tarla'), 'ilaç',     250,  '2026-04-05', 'Böcek ilacı'),
  (test_user_id, (SELECT id FROM bahce_ids WHERE ad = 'Güney Bahçesi'), 'tohum',  180,  '2026-03-10', 'Biber tohumu'),
  (test_user_id, (SELECT id FROM bahce_ids WHERE ad = 'Meyve Bahçesi'), 'işçilik',800,  '2026-04-12', 'Budama işçiliği'),
  (test_user_id, NULL, 'ekipman', 1200, '2026-03-20', 'Sulama hortumu');

-- Gelirler (geçmiş dönem)
WITH bahce_ids AS (SELECT id, ad FROM public.bahceler WHERE user_id = test_user_id)
INSERT INTO public.gelirler (user_id, bahce_id, urun, miktar_kg, gelir, tarih) VALUES
  (test_user_id, (SELECT id FROM bahce_ids WHERE ad = 'Kuzey Tarla'),   'Domates', 850, 4250, '2026-03-01'),
  (test_user_id, (SELECT id FROM bahce_ids WHERE ad = 'Güney Bahçesi'), 'Biber',   320, 2240, '2026-02-15'),
  (test_user_id, (SELECT id FROM bahce_ids WHERE ad = 'Meyve Bahçesi'), 'Elma',    1200, 3600, '2026-01-10');

RAISE NOTICE 'Seed verisi basariyla eklendi!';
END $$;
