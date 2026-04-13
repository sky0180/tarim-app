-- Ekip/paylasim tablosu
-- Supabase SQL Editor'de calistirin

CREATE TABLE IF NOT EXISTS public.bahce_ekip (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  bahce_id    uuid NOT NULL REFERENCES public.bahceler(id) ON DELETE CASCADE,
  owner_id    uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  uye_email   text NOT NULL,
  uye_id      uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  rol         text NOT NULL DEFAULT 'izleyici', -- 'izleyici', 'editor', 'yonetici'
  davet_kabul boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE(bahce_id, uye_email)
);

ALTER TABLE public.bahce_ekip ENABLE ROW LEVEL SECURITY;

-- Sahip ekibi yonetir
CREATE POLICY "Sahip ekibi yonetir" ON public.bahce_ekip
  FOR ALL USING (auth.uid() = owner_id);

-- Uye kendi kaydini gorebilir
CREATE POLICY "Uye kendi kaydini gorur" ON public.bahce_ekip
  FOR SELECT USING (auth.uid() = uye_id);
