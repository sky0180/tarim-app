-- Supabase SQL Editor'de çalıştır
-- Mevcut şemaya admin kolonu ekler

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin boolean NOT NULL DEFAULT false;

-- Kendi hesabını admin yap (email adresini değiştir)
UPDATE public.profiles
SET is_admin = true
WHERE email = 'albatros0180@outlook.com';  -- Senin email adresin

-- Admin erişim kontrolü için fonksiyon
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()),
    false
  );
$$;
