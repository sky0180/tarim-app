# Özellik Haritası: Flutter+FastAPI → Next.js+Supabase

## Auth
| Eskisi                        | Yenisi                                 | Not                          |
|-------------------------------|----------------------------------------|------------------------------|
| FastAPI JWT + manuel cookie   | Supabase Auth (SSR)                    | Hazır; social login da var   |
| Flutter SecureStorage         | Supabase SSR cookie (httpOnly)         | XSS'e karşı daha güvenli    |
| Middleware manuel             | middleware.ts (Next.js)                | 10 satır yeterli             |

## Veritabanı
| Eskisi                        | Yenisi                                 | Not                          |
|-------------------------------|----------------------------------------|------------------------------|
| SQLAlchemy async + Alembic    | Supabase (PostgreSQL) + migrations     | GUI'den de yönetilebilir     |
| Redis cache                   | Supabase realtime + Next.js cache      | Redis servisi kalktı         |
| ARQ worker queue              | Supabase Edge Functions (cron)         | Ayrı servis yok              |
| SQLite offline (Flutter)      | PWA + browser cache                    | Yeterli çoğu senaryo için    |

## Özellikler
| Flutter Ekranı                | Next.js Karşılığı                      | Dosya                        |
|-------------------------------|----------------------------------------|------------------------------|
| Bahçeler listesi              | /bahce                                 | app/bahce/page.tsx           |
| Bahçe detayı                  | /bahce/[id]                            | app/bahce/[id]/page.tsx      |
| Bitki yönetimi                | /bitki                                 | app/bitki/page.tsx           |
| Operasyonlar                  | /operasyon                             | app/operasyon/page.tsx       |
| Finans (gelir/harcama)        | /finans                                | app/finans/page.tsx          |
| AI Danışman (Claude API)      | /ai-danisман                           | app/ai-danisман/page.tsx     |
| Profil + Pro üyelik           | /profil                                | app/profil/page.tsx          |
| Hava durumu widget            | Dashboard + Open-Meteo fetch           | app/dashboard/page.tsx       |
| QR takip                      | /bahce/[id]?qr=true                    | Supabase qr_kod kolonu       |
| Fotoğraf yükleme              | Supabase Storage                       | app/api/upload/route.ts      |

## Backend Servisler
| Eskisi                        | Yenisi                                 | Kazanım                      |
|-------------------------------|----------------------------------------|------------------------------|
| 15 FastAPI router             | API Routes (Next.js)                   | Tek repo, tek deploy         |
| Redis pub/sub                 | Supabase Realtime                      | Konfigürasyon yok            |
| ARQ scheduled tasks           | pg_cron (Supabase built-in)            | Dashboard'dan yönetilir      |
| CORS config sorunu            | Same-origin (API routes)               | CORS problemi ortadan kalktı |
| .env inline yorum hatası      | Next.js .env.local (güvenli parsing)   | Sorun yok                    |

## Pro Üyelik
| Eskisi                        | Yenisi                                 |
|-------------------------------|----------------------------------------|
| Manuel Python middleware      | Supabase RLS policy                    |
| FastAPI dependency injection  | `profiles.is_pro` kontrolü + RLS       |

## Deploy
| Eskisi                        | Yenisi                                 |
|-------------------------------|----------------------------------------|
| VPS + Docker Compose          | Vercel (Next.js) + Supabase cloud      |
| Manuel SSL/Nginx              | Otomatik SSL                           |
| 3 servis (API+Redis+Worker)   | 2 platform, 0 DevOps                   |
