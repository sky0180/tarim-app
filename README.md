# 🌿 Akıllı Bahçe — Kurulum Kılavuzu

## Stack
- **Frontend + Backend:** Next.js 14 (App Router)
- **Veritabanı + Auth + Storage:** Supabase
- **AI:** Anthropic Claude API
- **Deploy:** Vercel + Supabase Cloud

---

## 1. Supabase Kurulum
1. [supabase.com](https://supabase.com) → New Project oluştur
2. **SQL Editor** → `supabase/schema.sql` içeriğini yapıştır → Run
3. Project Settings → API → URL ve anon key'i kopyala

## 2. Yerel Geliştirme
```bash
# Bağımlılıkları yükle
npm install

# .env.local dosyasını oluştur
cp .env.local.example .env.local
# → Supabase URL, anon key ve Anthropic API key'i gir

# Geliştirme sunucusu
npm run dev
# → http://localhost:3000
```

## 3. Vercel Deploy
```bash
# Vercel CLI
npm i -g vercel
vercel

# Environment variables'ları Vercel dashboard'dan ekle:
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
# SUPABASE_SERVICE_ROLE_KEY
# ANTHROPIC_API_KEY
```

---

## Klasör Yapısı
```
tarim-app/
├── app/
│   ├── auth/login/          # Giriş ekranı
│   ├── dashboard/           # Ana panel
│   ├── bahce/               # Bahçe yönetimi
│   ├── bitki/               # Bitki takibi
│   ├── operasyon/           # Operasyon planı
│   ├── finans/              # Gelir/gider
│   ├── ai-danisман/         # AI sohbet
│   └── api/                 # API route'ları
├── components/
│   └── layout/Sidebar.tsx   # Yan menü
├── lib/
│   ├── supabase/            # Client/server oluşturucular
│   └── types/database.ts    # TypeScript tipleri
├── supabase/
│   └── schema.sql           # Tüm tablo + RLS + trigger
└── middleware.ts             # Auth guard
```

## Pro Üyelik Limitleri (DB Trigger ile)
| Özellik       | Ücretsiz | Pro    |
|---------------|----------|--------|
| Bahçe         | 3        | Sınırsız |
| Bitki         | 20       | Sınırsız |
| AI Danışman   | 10/gün   | Sınırsız |
| Fotoğraf      | 50MB     | 5GB    |
