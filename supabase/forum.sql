-- Forum tablosu
CREATE TABLE IF NOT EXISTS public.forum_konular (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  baslik      text NOT NULL,
  icerik      text NOT NULL,
  kategori    text NOT NULL DEFAULT 'genel',
  begeni      int NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.forum_cevaplar (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  konu_id     uuid NOT NULL REFERENCES public.forum_konular(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  icerik      text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.forum_konular ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_cevaplar ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Forum herkese acik" ON public.forum_konular FOR SELECT USING (true);
CREATE POLICY "Kendi konusunu yonet" ON public.forum_konular FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Cevaplar herkese acik" ON public.forum_cevaplar FOR SELECT USING (true);
CREATE POLICY "Kendi cevabini yonet" ON public.forum_cevaplar FOR ALL USING (auth.uid() = user_id);
