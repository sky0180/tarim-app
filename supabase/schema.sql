-- ============================================================
-- AKILLI BAHCE — Supabase Şema
-- Supabase Dashboard > SQL Editor'e yapıştır ve çalıştır
-- ============================================================

-- UUID extension (genellikle zaten aktif)
create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. PROFILES (auth.users ile otomatik senkron)
-- ============================================================
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  ad_soyad    text,
  telefon     text,
  sehir       text,
  is_pro      boolean not null default false,
  pro_bitis   timestamptz,
  avatar_url  text,
  created_at  timestamptz not null default now()
);

-- Yeni kullanıcı kaydolunca otomatik profil oluştur
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- 2. BAHCELER
-- ============================================================
create table public.bahceler (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  ad          text not null,
  konum       text,
  alan_m2     numeric(10,2),
  urun_tipi   text,               -- 'domates', 'elma', 'buğday' vs.
  notlar      text,
  qr_kod      text unique,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- updated_at otomatik güncelle
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger bahceler_updated_at
  before update on public.bahceler
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- 3. BITKILER
-- ============================================================
create type public.bitki_durum as enum (
  'saglikli', 'hasta', 'hasat_bekleniyor', 'hasad_edildi'
);

create table public.bitkiler (
  id            uuid primary key default uuid_generate_v4(),
  bahce_id      uuid not null references public.bahceler(id) on delete cascade,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  ad            text not null,
  tur           text,
  ekim_tarihi   date,
  hasat_tarihi  date,
  durum         public.bitki_durum not null default 'saglikli',
  foto_url      text,
  notlar        text,
  created_at    timestamptz not null default now()
);

-- ============================================================
-- 4. OPERASYONLAR
-- ============================================================
create type public.operasyon_tip as enum (
  'sulama', 'ilaclama', 'gübreleme', 'budama', 'hasat', 'diger'
);

create table public.operasyonlar (
  id          uuid primary key default uuid_generate_v4(),
  bahce_id    uuid not null references public.bahceler(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  tip         public.operasyon_tip not null,
  tarih       date not null,
  notlar      text,
  maliyet     numeric(10,2),
  tamamlandi  boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- 5. HARCAMALAR
-- ============================================================
create type public.harcama_kategori as enum (
  'tohum', 'gübre', 'ilaç', 'ekipman', 'işçilik', 'diger'
);

create table public.harcamalar (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  bahce_id     uuid references public.bahceler(id) on delete set null,
  kategori     public.harcama_kategori not null,
  miktar       numeric(12,2) not null check (miktar > 0),
  para_birimi  text not null default 'TRY',
  tarih        date not null,
  aciklama     text,
  created_at   timestamptz not null default now()
);

-- ============================================================
-- 6. GELIRLER
-- ============================================================
create table public.gelirler (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  bahce_id     uuid references public.bahceler(id) on delete set null,
  urun         text not null,
  miktar_kg    numeric(10,2),
  gelir        numeric(12,2) not null check (gelir >= 0),
  para_birimi  text not null default 'TRY',
  tarih        date not null,
  aciklama     text,
  created_at   timestamptz not null default now()
);

-- ============================================================
-- 7. AI SOHBETLER
-- ============================================================
create table public.ai_sohbetler (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  mesajlar    jsonb not null default '[]',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger ai_sohbetler_updated_at
  before update on public.ai_sohbetler
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- 8. ROW LEVEL SECURITY (RLS)
-- Herkes yalnızca kendi verisini görür
-- ============================================================
alter table public.profiles      enable row level security;
alter table public.bahceler      enable row level security;
alter table public.bitkiler      enable row level security;
alter table public.operasyonlar  enable row level security;
alter table public.harcamalar    enable row level security;
alter table public.gelirler      enable row level security;
alter table public.ai_sohbetler  enable row level security;

-- Profiles
create policy "Kendi profilini gör" on public.profiles
  for all using (auth.uid() = id);

-- Bahceler
create policy "Kendi bahçelerini yönet" on public.bahceler
  for all using (auth.uid() = user_id);

-- Bitkiler
create policy "Kendi bitkilerini yönet" on public.bitkiler
  for all using (auth.uid() = user_id);

-- Operasyonlar
create policy "Kendi operasyonlarını yönet" on public.operasyonlar
  for all using (auth.uid() = user_id);

-- Harcamalar
create policy "Kendi harcamalarını yönet" on public.harcamalar
  for all using (auth.uid() = user_id);

-- Gelirler
create policy "Kendi gelirlerini yönet" on public.gelirler
  for all using (auth.uid() = user_id);

-- AI Sohbetler
create policy "Kendi sohbetlerini yönet" on public.ai_sohbetler
  for all using (auth.uid() = user_id);

-- ============================================================
-- 9. PRO ÜYELİK — RLS ile kısıtlama örneği
-- Örnek: Pro olmayan kullanıcı max 3 bahçe ekleyebilir
-- ============================================================
create or replace function public.check_bahce_limit()
returns trigger language plpgsql security definer as $$
declare
  bahce_sayisi int;
  kullanici_pro boolean;
begin
  select count(*), (select is_pro from public.profiles where id = new.user_id)
  into bahce_sayisi, kullanici_pro
  from public.bahceler
  where user_id = new.user_id;

  if not kullanici_pro and bahce_sayisi >= 3 then
    raise exception 'Ücretsiz hesapta maksimum 3 bahçe eklenebilir. Pro''ya geçin!';
  end if;
  return new;
end;
$$;

create trigger bahce_limit_check
  before insert on public.bahceler
  for each row execute procedure public.check_bahce_limit();

-- ============================================================
-- 10. PERFORMANS İNDEKSLERİ
-- ============================================================
create index idx_bahceler_user     on public.bahceler(user_id);
create index idx_bitkiler_bahce    on public.bitkiler(bahce_id);
create index idx_bitkiler_user     on public.bitkiler(user_id);
create index idx_operasyonlar_user on public.operasyonlar(user_id);
create index idx_operasyonlar_tarih on public.operasyonlar(tarih desc);
create index idx_harcamalar_user   on public.harcamalar(user_id);
create index idx_harcamalar_tarih  on public.harcamalar(tarih desc);
create index idx_gelirler_user     on public.gelirler(user_id);
create index idx_gelirler_tarih    on public.gelirler(tarih desc);

-- ============================================================
-- 11. SUPABASE STORAGE (fotoğraflar için)
-- Dashboard > Storage > New Bucket ile de yapılabilir
-- ============================================================
insert into storage.buckets (id, name, public)
values ('bitki-fotolar', 'bitki-fotolar', false);

-- Kullanıcı kendi klasörüne yazar
create policy "Kendi fotoğraflarını yükle" on storage.objects
  for insert with check (
    bucket_id = 'bitki-fotolar' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Kendi fotoğraflarını görüntüle" on storage.objects
  for select using (
    bucket_id = 'bitki-fotolar' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- ============================================================
-- TAMAMLANDI ✅
-- ============================================================
