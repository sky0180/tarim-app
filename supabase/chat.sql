-- Kullaniciler arasi sohbet
-- Supabase SQL Editor'de calistirin

-- Sohbet odalari (DM veya grup)
CREATE TABLE IF NOT EXISTS public.chat_odalar (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tip         text NOT NULL DEFAULT 'dm', -- 'dm' veya 'grup'
  ad          text, -- grup sohbetleri icin
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Oda uyeleri
CREATE TABLE IF NOT EXISTS public.chat_uyeler (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  oda_id      uuid NOT NULL REFERENCES public.chat_odalar(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE(oda_id, user_id)
);

-- Mesajlar
CREATE TABLE IF NOT EXISTS public.chat_mesajlar (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  oda_id      uuid NOT NULL REFERENCES public.chat_odalar(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  icerik      text NOT NULL,
  okundu      boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.chat_odalar  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_uyeler  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_mesajlar ENABLE ROW LEVEL SECURITY;

-- Kendi oda uyeligini gor
CREATE POLICY "Kendi odasini gor" ON public.chat_odalar
  FOR SELECT USING (
    id IN (SELECT oda_id FROM public.chat_uyeler WHERE user_id = auth.uid())
  );

-- Oda uyeleri
CREATE POLICY "Oda uyelerini gor" ON public.chat_uyeler
  FOR SELECT USING (
    oda_id IN (SELECT oda_id FROM public.chat_uyeler WHERE user_id = auth.uid())
  );
CREATE POLICY "Odaya katil" ON public.chat_uyeler
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Mesajlar
CREATE POLICY "Oda mesajlarini gor" ON public.chat_mesajlar
  FOR SELECT USING (
    oda_id IN (SELECT oda_id FROM public.chat_uyeler WHERE user_id = auth.uid())
  );
CREATE POLICY "Mesaj gonder" ON public.chat_mesajlar
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND
    oda_id IN (SELECT oda_id FROM public.chat_uyeler WHERE user_id = auth.uid())
  );

-- Realtime icin
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_mesajlar;

-- Indexler
CREATE INDEX idx_chat_mesajlar_oda ON public.chat_mesajlar(oda_id, created_at DESC);
CREATE INDEX idx_chat_uyeler_user  ON public.chat_uyeler(user_id);
