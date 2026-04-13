# 🚀 Deploy Rehberi

## Gereksinimler
- Node.js 18+
- Git
- Vercel hesabı (ücretsiz)
- Supabase hesabı (ücretsiz tier yeterli)

---

## 1. Supabase Kurulum

### 1.1 Proje oluştur
1. [supabase.com](https://supabase.com) → **New Project**
2. Organization, proje adı, şifre, bölge seç → **Create New Project**
3. ~2 dakika bekle

### 1.2 Şemayı kur
1. Sol menü → **SQL Editor** → **New Query**
2. `supabase/schema.sql` içeriğini yapıştır → **Run** (yeşil buton)
3. "Success" mesajı görünmeli

### 1.3 API bilgilerini al
1. Sol menü → **Project Settings** → **API**
2. Şunları kopyala:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** → `SUPABASE_SERVICE_ROLE_KEY` (gizli tut!)

### 1.4 Storage bucket oluştur
> schema.sql'deki INSERT otomatik yapar, ama elle de yapabilirsin:
1. Sol menü → **Storage** → **New Bucket**
2. Name: `bitki-fotolar`, Public: **Kapalı** → Create

---

## 2. Vercel Deploy

### 2.1 GitHub'a yükle
```bash
cd tarim-app
git init
git add .
git commit -m "initial commit"
gh repo create tarim-app --public --push
# veya: git remote add origin ... && git push -u origin main
```

### 2.2 Vercel bağla
1. [vercel.com](https://vercel.com) → **Add New Project**
2. GitHub repo'nu seç → **Import**
3. Framework: **Next.js** (otomatik algılanır)

### 2.3 Environment variables ekle
Vercel dashboard → **Settings** → **Environment Variables**:

| Değişken | Değer |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service key |
| `ANTHROPIC_API_KEY` | Anthropic API key |
| `NEXT_PUBLIC_WEATHER_LAT` | `37.0` (Adana enlem) |
| `NEXT_PUBLIC_WEATHER_LON` | `35.3` (Adana boylam) |
| `IYZICO_API_KEY` | iyzico API key (Pro için) |
| `IYZICO_SECRET_KEY` | iyzico secret key |
| `IYZICO_BASE_URL` | `https://api.iyzipay.com` (prod) |

### 2.4 Deploy et
**Deploy** butonuna bas → ~2 dakika bekle → URL alırsın ✅

---

## 3. Supabase Auth Ayarları

### URL yapılandırması
1. Supabase → **Authentication** → **URL Configuration**
2. **Site URL**: `https://senin-uygulamanin.vercel.app`
3. **Redirect URLs**: `https://senin-uygulamanin.vercel.app/**`

### Email şablonları (isteğe bağlı)
1. **Authentication** → **Email Templates**
2. Türkçe şablon ekle

---

## 4. iyzico Entegrasyonu

### Sandbox test
1. [dev.iyzipay.com](https://dev.iyzipay.com) → Hesap oluştur
2. API Key ve Secret Key al
3. `.env.local`'de `IYZICO_BASE_URL=https://sandbox-api.iyzipay.com` kullan

### Canlı geçiş
1. iyzico merchant başvurusu tamamla
2. Canlı API key al
3. `IYZICO_BASE_URL=https://api.iyzipay.com` yap

### Test kart numaraları
```
Başarılı: 5528790000000008
          CVC: 123 | Ay/Yıl: 12/30

Başarısız: 5406670000000009
```

---

## 5. Özel Domain (isteğe bağlı)

```bash
# Vercel CLI ile
vercel domains add bahcem.com
# Vercel → Settings → Domains → Add
```

---

## 6. Yerel Geliştirme

```bash
npm install
cp .env.local.example .env.local
# .env.local dosyasını doldurun

npm run dev
# → http://localhost:3000
```

### Supabase tipleri yenile
```bash
npm run db:types
# lib/types/database.ts otomatik güncellenir
```

---

## 7. Hızlı Kontrol Listesi

- [ ] Supabase schema.sql çalıştırıldı
- [ ] Auth URL'leri yapılandırıldı  
- [ ] Tüm env variables eklendi
- [ ] Storage bucket oluşturuldu
- [ ] İlk kullanıcı kaydı test edildi
- [ ] Bahçe ekleme test edildi
- [ ] AI Danışman test edildi
- [ ] Hava durumu widget çalışıyor
- [ ] Ödeme sayfası (sandbox) test edildi
