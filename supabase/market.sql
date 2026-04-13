-- Marketplace tablosu
-- Supabase SQL Editor'de calistirin

CREATE TABLE IF NOT EXISTS public.market_ilanlar (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  baslik      text NOT NULL,
  aciklama    text,
  fiyat       numeric(10,2) NOT NULL CHECK (fiyat >= 0),
  birim       text NOT NULL DEFAULT 'kg',
  miktar      numeric(10,2),
  konum       text,
  kategori    text NOT NULL DEFAULT 'diger',
  iletisim    text,
  aktif       boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.market_ilanlar ENABLE ROW LEVEL SECURITY;

-- Herkes ilanları görebilir
CREATE POLICY "Ilanlar herkese acik" ON public.market_ilanlar
  FOR SELECT USING (aktif = true);

-- Kullanici kendi ilanını yonetir
CREATE POLICY "Kendi ilanini yonet" ON public.market_ilanlar
  FOR ALL USING (auth.uid() = user_id);

CREATE INDEX idx_market_kategori ON public.market_ilanlar(kategori);
CREATE INDEX idx_market_user ON public.market_ilanlar(user_id);
