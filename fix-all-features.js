const fs = require('fs')

function yaz(yol, icerik) {
  const klasor = yol.split('/').slice(0, -1).join('/')
  if (klasor) fs.mkdirSync(klasor, { recursive: true })
  fs.writeFileSync(yol, icerik, 'utf8')
  console.log('OK:', yol)
}

// ─── 1. AI DANIŞMAN (Anthropic API) ──────────────────────────────────────────
yaz('app/api/ai/route.ts', `import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const { mesaj, gecmis = [] } = await request.json()

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey || apiKey === 'your-anthropic-key') {
    return NextResponse.json({
      cevap: '⚠️ AI Danisман icin ANTHROPIC_API_KEY gerekli. .env.local dosyasina ekleyin.'
    })
  }

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-opus-4-5',
        max_tokens: 1024,
        system: \`Sen deneyimli bir Turk tarim danismanisın. Ciftcilere pratik, anlasilir tavsiyeler verirsin.
Kisa ve net cevaplar ver. Teknik terimleri Turkce acikla.
Sulama, gübreleme, hasat, haşere kontrolu, toprak yonetimi konularinda uzmansin.\`,
        messages: [
          ...gecmis.slice(-10),
          { role: 'user', content: mesaj }
        ],
      }),
    })

    const json = await res.json()
    if (!res.ok) throw new Error(json.error?.message || 'API hatası')
    const cevap = json.content?.[0]?.text || 'Yanit alinamadi.'
    return NextResponse.json({ cevap })
  } catch (err: any) {
    return NextResponse.json({ cevap: 'Hata: ' + err.message }, { status: 500 })
  }
}
`)

// ─── 2. AI DANIŞMAN SAYFASI ────────────────────────────────────────────────
yaz('app/ai-danisman/page.tsx', `'use client'
import { useState, useRef, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

type Msg = { role: 'user'|'assistant', content: string }

const HIZLI = [
  'Domateslerim neden sariyor?',
  'Haftalik sulama programi nasil olmali?',
  'Organik gubre onerileri neler?',
  'Yaprak bitlerine karsi ne yapabilirim?',
  'Biber hasadi ne zaman yapilmali?',
  'Toprak pH degeri nasil duzeltilir?',
]

export default function AiDanismanPage() {
  const [mesajlar, setMesajlar] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [user, setUser] = useState<any>(null)
  const altRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUser(data.user)
    })
  }, [])

  useEffect(() => {
    altRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mesajlar])

  const gonder = async (soru?: string) => {
    const metin = soru || input.trim()
    if (!metin || yukleniyor) return
    const yeni: Msg[] = [...mesajlar, { role: 'user', content: metin }]
    setMesajlar(yeni)
    setInput('')
    setYukleniyor(true)
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mesaj: metin, gecmis: mesajlar }),
      })
      const json = await res.json()
      setMesajlar([...yeni, { role: 'assistant', content: json.cevap || 'Yanit alinamadi.' }])
    } catch {
      setMesajlar([...yeni, { role: 'assistant', content: 'Baglanti hatasi. Lutfen tekrar deneyin.' }])
    }
    setYukleniyor(false)
  }

  const temizle = () => setMesajlar([])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 60px)' }}>
      {/* Başlık */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 'bold', color: '#2f3d22', margin: 0 }}>✨ AI Danisман</h2>
          <p style={{ color: '#888', fontSize: 13, margin: '4px 0 0' }}>Tarim sorularinizi sorun, kisisel tavsiye alin</p>
        </div>
        {mesajlar.length > 0 && (
          <button onClick={temizle} style={{ background: '#f0f0f0', border: 'none', borderRadius: 10, padding: '8px 16px', cursor: 'pointer', fontSize: 13, color: '#666' }}>
            🗑️ Temizle
          </button>
        )}
      </div>

      {/* Sohbet alanı */}
      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 16 }}>
        {mesajlar.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>🌿</div>
            <h3 style={{ color: '#2f3d22', marginBottom: 8 }}>Tarim Danismaniniz</h3>
            <p style={{ color: '#888', marginBottom: 24, fontSize: 14 }}>Bahcenizle ilgili her soruyu sorabilirsiniz</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', maxWidth: 500, margin: '0 auto' }}>
              {HIZLI.map(s => (
                <button key={s} onClick={() => gonder(s)}
                  style={{ background: 'white', border: '1px solid #ddd', padding: '10px 16px', borderRadius: 20, cursor: 'pointer', fontSize: 13, color: '#547136', transition: 'all 0.2s' }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {mesajlar.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 12, alignItems: 'flex-end', gap: 8 }}>
            {m.role === 'assistant' && (
              <div style={{ width: 32, height: 32, background: '#547136', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🌿</div>
            )}
            <div style={{
              maxWidth: '72%', padding: '12px 16px', borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              background: m.role === 'user' ? '#547136' : 'white',
              color: m.role === 'user' ? 'white' : '#333',
              border: m.role === 'assistant' ? '1px solid #eee' : 'none',
              fontSize: 14, lineHeight: 1.6,
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              whiteSpace: 'pre-wrap',
            }}>
              {m.content}
            </div>
          </div>
        ))}

        {yukleniyor && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'flex-end' }}>
            <div style={{ width: 32, height: 32, background: '#547136', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🌿</div>
            <div style={{ background: 'white', border: '1px solid #eee', borderRadius: '18px 18px 18px 4px', padding: '14px 18px' }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{ width: 8, height: 8, background: '#547136', borderRadius: '50%', opacity: 0.6, animation: \`bounce 1.2s \${i*0.2}s infinite\` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={altRef} />
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 10, padding: '12px 0' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && gonder()}
          placeholder="Sorunuzu yazin... (Enter ile gonder)"
          disabled={yukleniyor}
          style={{ flex: 1, border: '1px solid #ddd', borderRadius: 14, padding: '12px 18px', fontSize: 14, outline: 'none', background: yukleniyor ? '#f9f9f9' : 'white' }}
        />
        <button onClick={() => gonder()} disabled={!input.trim() || yukleniyor}
          style={{ background: input.trim() && !yukleniyor ? '#547136' : '#ccc', color: 'white', border: 'none', borderRadius: 14, padding: '12px 20px', cursor: input.trim() && !yukleniyor ? 'pointer' : 'default', fontSize: 18, transition: 'background 0.2s' }}>
          ➤
        </button>
      </div>

      <style>{
        \`@keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }\`
      }</style>
    </div>
  )
}
`)

// ─── 3. BİLDİRİMLER / HATIRLATICILAR ─────────────────────────────────────────
yaz('app/bildirim/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Bildirim = {
  id: string
  tip: 'uyari' | 'bilgi' | 'basari'
  mesaj: string
  tarih: string
  okundu: boolean
}

function bekleyenBildirimler(operasyonlar: any[], bitkiler: any[]): Bildirim[] {
  const bugun = new Date()
  const bildirimler: Bildirim[] = []

  // Gecikmiş operasyonlar
  operasyonlar.filter(o => !o.tamamlandi).forEach(op => {
    const opTarih = new Date(op.tarih)
    const fark = Math.floor((bugun.getTime() - opTarih.getTime()) / (1000*60*60*24))
    if (fark > 0) {
      bildirimler.push({
        id: 'op_' + op.id,
        tip: 'uyari',
        mesaj: \`"\${op.bahceler?.ad || 'Bahce'}" icin \${op.tip} operasyonu \${fark} gun gecikti!\`,
        tarih: op.tarih,
        okundu: false,
      })
    } else if (fark === 0) {
      bildirimler.push({
        id: 'op_' + op.id,
        tip: 'bilgi',
        mesaj: \`Bugun: "\${op.bahceler?.ad || 'Bahce'}" icin \${op.tip} yapilmali\`,
        tarih: op.tarih,
        okundu: false,
      })
    }
  })

  // Hasta bitkiler
  bitkiler.filter(b => b.durum === 'hasta').forEach(b => {
    bildirimler.push({
      id: 'bitki_' + b.id,
      tip: 'uyari',
      mesaj: \`"\${b.ad}" hasta durumunda! Kontrol edin.\`,
      tarih: new Date().toISOString().split('T')[0],
      okundu: false,
    })
  })

  // Hasat zamanı yaklaşanlar
  bitkiler.filter(b => b.hasat_tarihi && b.durum !== 'hasad_edildi').forEach(b => {
    const hasat = new Date(b.hasat_tarihi)
    const fark = Math.floor((hasat.getTime() - bugun.getTime()) / (1000*60*60*24))
    if (fark >= 0 && fark <= 7) {
      bildirimler.push({
        id: 'hasat_' + b.id,
        tip: fark <= 2 ? 'uyari' : 'bilgi',
        mesaj: \`"\${b.ad}" icin hasat zamani \${fark === 0 ? 'BUGUN' : fark + ' gun sonra'}!\`,
        tarih: b.hasat_tarihi,
        okundu: false,
      })
    }
  })

  return bildirimler.sort((a, b) => a.tarih < b.tarih ? 1 : -1)
}

const TIP_STIL: any = {
  uyari:  { bg: '#ffebee', border: '#ffcdd2', renk: '#c62828', ikon: '⚠️' },
  bilgi:  { bg: '#e3f2fd', border: '#bbdefb', renk: '#1565c0', ikon: '📋' },
  basari: { bg: '#e8f5e9', border: '#c8e6c9', renk: '#2e7d32', ikon: '✅' },
}

export default function BildirimPage() {
  const [bildirimler, setBildirimler] = useState<Bildirim[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const uid = data.user.id
      const [ops, bitkiler] = await Promise.all([
        supabase.from('operasyonlar').select('*,bahceler(ad)').eq('user_id', uid).eq('tamamlandi', false),
        supabase.from('bitkiler').select('*').eq('user_id', uid),
      ])
      setBildirimler(bekleyenBildirimler(ops.data || [], bitkiler.data || []))
      setLoading(false)
    })
  }, [])

  if (loading) return <div style={{ padding: 40, color: '#666' }}>Yukleniyor...</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 'bold', color: '#2f3d22', margin: 0 }}>🔔 Bildirimler</h2>
          <p style={{ color: '#888', fontSize: 14, margin: '4px 0 0' }}>{bildirimler.length} aktif bildirim</p>
        </div>
      </div>

      {bildirimler.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, background: 'white', borderRadius: 20, border: '1px solid #eee' }}>
          <p style={{ fontSize: 48, margin: '0 0 12px' }}>✅</p>
          <h3 style={{ color: '#2e7d32', margin: '0 0 8px' }}>Harika! Her sey yolunda</h3>
          <p style={{ color: '#888', fontSize: 14 }}>Hic bekleyen bildirim yok.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {bildirimler.map(b => {
            const s = TIP_STIL[b.tip]
            return (
              <div key={b.id} style={{ background: s.bg, border: '1px solid ' + s.border, borderRadius: 14, padding: '16px 20px', display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <span style={{ fontSize: 24, flexShrink: 0 }}>{s.ikon}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600, color: s.renk, fontSize: 14 }}>{b.mesaj}</p>
                  <p style={{ margin: '4px 0 0', fontSize: 12, color: '#888' }}>{b.tarih}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Hatırlatıcı ayarları */}
      <div style={{ background: 'white', borderRadius: 16, border: '1px solid #eee', padding: 20, marginTop: 24 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 600 }}>💡 Otomatik Hatirlaticilar</h3>
        <p style={{ color: '#888', fontSize: 14, margin: '0 0 12px' }}>Asagidaki durumlar otomatik olarak bildirime donusur:</p>
        {[
          '⚠️ Gecikmiş operasyonlar (planlanan tarih gecince)',
          '🔴 Hasta bitki uyarilari',
          '🌾 Hasat zamani yaklasan bitkiler (7 gun oncesinden)',
          '📋 Bugun yapilmasi gereken operasyonlar',
        ].map(item => (
          <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid #f5f5f5', fontSize: 14, color: '#555' }}>
            {item}
          </div>
        ))}
      </div>
    </div>
  )
}
`)

// ─── 4. TAKVİM GÖRÜNÜMÜ ──────────────────────────────────────────────────────
yaz('app/takvim/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const TIP_IKON: any = { sulama:'💧', ilaclama:'🧪', gübreleme:'🌱', budama:'✂️', hasat:'🌾', diger:'📋' }
const TIP_RENK: any = { sulama:'#1565c0', ilaclama:'#6a1b9a', gübreleme:'#2e7d32', budama:'#e65100', hasat:'#f9a825', diger:'#546e7a' }

const GUNLER = ['Pzt','Sal','Car','Per','Cum','Cmt','Paz']
const AYLAR_TR = ['Ocak','Subat','Mart','Nisan','Mayis','Haziran','Temmuz','Agustos','Eylul','Ekim','Kasim','Aralik']

export default function TakvimPage() {
  const [operasyonlar, setOperasyonlar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [seciliAy, setSeciliAy] = useState(new Date())
  const [seciliGun, setSeciliGun] = useState<string|null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: ops } = await supabase.from('operasyonlar')
        .select('*,bahceler(ad)')
        .eq('user_id', data.user.id)
        .order('tarih')
      setOperasyonlar(ops || [])
      setLoading(false)
    })
  }, [])

  const yil = seciliAy.getFullYear()
  const ay = seciliAy.getMonth()
  const ilkGun = new Date(yil, ay, 1)
  const sonGun = new Date(yil, ay + 1, 0)
  const baslangicOffset = (ilkGun.getDay() + 6) % 7 // Pazartesi=0

  const gunler: (number|null)[] = []
  for (let i = 0; i < baslangicOffset; i++) gunler.push(null)
  for (let i = 1; i <= sonGun.getDate(); i++) gunler.push(i)
  while (gunler.length % 7 !== 0) gunler.push(null)

  const opMap: Record<string, any[]> = {}
  operasyonlar.forEach(op => {
    if (!opMap[op.tarih]) opMap[op.tarih] = []
    opMap[op.tarih].push(op)
  })

  const seciliOps = seciliGun ? (opMap[seciliGun] || []) : []

  const oncekiAy = () => setSeciliAy(new Date(yil, ay - 1, 1))
  const sonrakiAy = () => setSeciliAy(new Date(yil, ay + 1, 1))
  const bugun = new Date().toISOString().split('T')[0]

  if (loading) return <div style={{ padding: 40, color: '#666' }}>Yukleniyor...</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 28, fontWeight: 'bold', color: '#2f3d22', margin: 0 }}>📅 Takvim</h2>
        <Link href="/operasyon/yeni" style={{ background: '#547136', color: 'white', padding: '10px 20px', borderRadius: 10, textDecoration: 'none', fontWeight: 500 }}>+ Operasyon Ekle</Link>
      </div>

      <div style={{ background: 'white', borderRadius: 16, border: '1px solid #eee', padding: 20, marginBottom: 20 }}>
        {/* Ay navigasyonu */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <button onClick={oncekiAy} style={{ background: '#f0f0f0', border: 'none', borderRadius: 10, padding: '8px 16px', cursor: 'pointer', fontSize: 18 }}>‹</button>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#2f3d22' }}>{AYLAR_TR[ay]} {yil}</h3>
          <button onClick={sonrakiAy} style={{ background: '#f0f0f0', border: 'none', borderRadius: 10, padding: '8px 16px', cursor: 'pointer', fontSize: 18 }}>›</button>
        </div>

        {/* Gün başlıkları */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, marginBottom: 8 }}>
          {GUNLER.map(g => (
            <div key={g} style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: '#888', padding: '4px 0' }}>{g}</div>
          ))}
        </div>

        {/* Günler */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
          {gunler.map((gun, i) => {
            if (!gun) return <div key={i} />
            const tarihStr = yil + '-' + String(ay+1).padStart(2,'0') + '-' + String(gun).padStart(2,'0')
            const ops = opMap[tarihStr] || []
            const isToday = tarihStr === bugun
            const isSelected = tarihStr === seciliGun
            return (
              <div key={i} onClick={() => setSeciliGun(isSelected ? null : tarihStr)}
                style={{
                  minHeight: 52, borderRadius: 10, padding: '6px 4px', cursor: 'pointer', position: 'relative',
                  background: isSelected ? '#547136' : isToday ? '#e8f5e9' : ops.length > 0 ? '#f8f8f8' : 'transparent',
                  border: isSelected ? 'none' : isToday ? '2px solid #547136' : '1px solid transparent',
                  transition: 'all 0.15s',
                }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: isToday || isSelected ? 700 : 400, color: isSelected ? 'white' : isToday ? '#2e7d32' : '#333', textAlign: 'center' }}>{gun}</p>
                {ops.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center', marginTop: 3 }}>
                    {ops.slice(0, 3).map(op => (
                      <div key={op.id} title={op.tip + ' - ' + op.bahceler?.ad}
                        style={{ width: 8, height: 8, borderRadius: '50%', background: isSelected ? 'rgba(255,255,255,0.8)' : TIP_RENK[op.tip] || '#666' }} />
                    ))}
                    {ops.length > 3 && <span style={{ fontSize: 9, color: isSelected ? 'white' : '#888' }}>+{ops.length-3}</span>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Seçili günün operasyonları */}
      {seciliGun && (
        <div style={{ background: 'white', borderRadius: 16, border: '1px solid #eee', padding: 20 }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 600 }}>
            {new Date(seciliGun + 'T12:00:00').toLocaleDateString('tr-TR', { day:'numeric', month:'long', year:'numeric' })}
          </h3>
          {seciliOps.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 24 }}>
              <p style={{ color: '#888', marginBottom: 12 }}>Bu gun icin operasyon yok.</p>
              <Link href={'/operasyon/yeni'} style={{ background: '#547136', color: 'white', padding: '8px 20px', borderRadius: 10, textDecoration: 'none', fontSize: 14 }}>+ Ekle</Link>
            </div>
          ) : (
            seciliOps.map(op => (
              <div key={op.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', borderRadius: 10, background: '#fafafa', marginBottom: 8 }}>
                <span style={{ fontSize: 22 }}>{TIP_IKON[op.tip] || '📋'}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600, textTransform: 'capitalize', fontSize: 14 }}>{op.tip}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 13, color: '#888' }}>{op.bahceler?.ad}{op.maliyet ? ' · ₺' + op.maliyet : ''}</p>
                  {op.notlar && <p style={{ margin: '2px 0 0', fontSize: 12, color: '#aaa' }}>{op.notlar}</p>}
                </div>
                <span style={{ fontSize: 18 }}>{op.tamamlandi ? '✅' : '⏳'}</span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Lejant */}
      <div style={{ background: 'white', borderRadius: 12, border: '1px solid #eee', padding: 16, marginTop: 16 }}>
        <p style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 600, color: '#555' }}>Lejant</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {Object.entries(TIP_RENK).map(([tip, renk]: any) => (
            <div key={tip} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#666' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: renk }} />
              <span style={{ textTransform: 'capitalize' }}>{TIP_IKON[tip]} {tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
`)

// ─── 5. RAPORLAR SAYFASI ──────────────────────────────────────────────────────
yaz('app/rapor/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function RaporPage() {
  const [veri, setVeri] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [aktifRapor, setAktifRapor] = useState<'ozet'|'finans'|'operasyon'>('ozet')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const uid = data.user.id
      const [b, bi, op, h, g] = await Promise.all([
        supabase.from('bahceler').select('*').eq('user_id', uid),
        supabase.from('bitkiler').select('*').eq('user_id', uid),
        supabase.from('operasyonlar').select('*,bahceler(ad)').eq('user_id', uid).order('tarih'),
        supabase.from('harcamalar').select('*').eq('user_id', uid).order('tarih'),
        supabase.from('gelirler').select('*').eq('user_id', uid).order('tarih'),
      ])
      setVeri({
        bahceler: b.data || [],
        bitkiler: bi.data || [],
        operasyonlar: op.data || [],
        harcamalar: h.data || [],
        gelirler: g.data || [],
      })
      setLoading(false)
    })
  }, [])

  const csvIndir = (baslik: string, sutunlar: string[], satirlar: any[][]) => {
    const bom = '\\uFEFF'
    const basliklar = sutunlar.join(';') + '\\n'
    const icerik = satirlar.map(s => s.map(v => String(v||'').replace(/;/g,',')).join(';')).join('\\n')
    const blob = new Blob([bom + basliklar + icerik], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = baslik + '_' + new Date().toISOString().split('T')[0] + '.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading || !veri) return <div style={{ padding: 40, color: '#666' }}>Yukleniyor...</div>

  const toplamH = veri.harcamalar.reduce((s: number, h: any) => s + (Number(h.miktar)||0), 0)
  const toplamG = veri.gelirler.reduce((s: number, g: any) => s + (Number(g.gelir)||0), 0)
  const saglikli = veri.bitkiler.filter((b: any) => b.durum === 'saglikli').length
  const hasta = veri.bitkiler.filter((b: any) => b.durum === 'hasta').length
  const tamamlanan = veri.operasyonlar.filter((o: any) => o.tamamlandi).length

  // Operasyon tip dağılımı
  const opTipler: Record<string,number> = {}
  veri.operasyonlar.forEach((o: any) => { opTipler[o.tip] = (opTipler[o.tip]||0) + 1 })

  const TAB_STIL = (aktif: boolean) => ({
    padding: '10px 20px', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: aktif ? 600 : 400,
    background: aktif ? '#547136' : '#f0f0f0', color: aktif ? 'white' : '#555', transition: 'all 0.2s'
  })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 28, fontWeight: 'bold', color: '#2f3d22', margin: 0 }}>📊 Raporlar</h2>
      </div>

      {/* Tab seçici */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button onClick={() => setAktifRapor('ozet')} style={TAB_STIL(aktifRapor==='ozet')}>📋 Ozet</button>
        <button onClick={() => setAktifRapor('finans')} style={TAB_STIL(aktifRapor==='finans')}>💰 Finans</button>
        <button onClick={() => setAktifRapor('operasyon')} style={TAB_STIL(aktifRapor==='operasyon')}>🔧 Operasyon</button>
      </div>

      {/* ÖZET RAPORU */}
      {aktifRapor === 'ozet' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 14 }}>
            {[
              { l:'Toplam Bahce', v:veri.bahceler.length, i:'🌳', bg:'#e8f5e9' },
              { l:'Toplam Bitki', v:veri.bitkiler.length, i:'🌱', bg:'#f3e5f5' },
              { l:'Saglikli Bitki', v:saglikli, i:'🟢', bg:'#e8f5e9' },
              { l:'Hasta Bitki', v:hasta, i:'🔴', bg:'#ffebee' },
              { l:'Tamamlanan Op.', v:tamamlanan, i:'✅', bg:'#e8f5e9' },
              { l:'Net Kar/Zarar', v:(toplamG-toplamH>0?'+':'')+Math.round(toplamG-toplamH).toLocaleString('tr-TR')+'₺', i:'💰', bg: toplamG>=toplamH?'#e8f5e9':'#ffebee' },
            ].map(k => (
              <div key={k.l} style={{ background: 'white', borderRadius: 14, border: '1px solid #eee', padding: 16 }}>
                <div style={{ width: 36, height: 36, background: k.bg, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, marginBottom: 8 }}>{k.i}</div>
                <p style={{ fontSize: 20, fontWeight: 'bold', margin: '0 0 2px' }}>{k.v}</p>
                <p style={{ fontSize: 12, color: '#888', margin: 0 }}>{k.l}</p>
              </div>
            ))}
          </div>

          {/* Bahçe listesi */}
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #eee', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Bahce Ozeti</h3>
              <button onClick={() => csvIndir('bahceler', ['Ad','Konum','Alan m2','Urun Tipi'], veri.bahceler.map((b:any) => [b.ad, b.konum, b.alan_m2, b.urun_tipi]))}
                style={{ background: '#e8f5e9', color: '#2e7d32', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 13 }}>
                ⬇️ CSV Indir
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead><tr style={{ background: '#f9f9f9' }}>
                {['Bahce','Konum','Alan','Urun'].map(h => <th key={h} style={{ textAlign:'left', padding:'10px 14px', fontSize:12, color:'#888', fontWeight:600, textTransform:'uppercase' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {veri.bahceler.map((b:any) => (
                  <tr key={b.id} style={{ borderTop: '1px solid #f0f0f0' }}>
                    <td style={{ padding:'10px 14px', fontWeight:500 }}>{b.ad}</td>
                    <td style={{ padding:'10px 14px', color:'#666' }}>{b.konum||'—'}</td>
                    <td style={{ padding:'10px 14px', color:'#666' }}>{b.alan_m2?b.alan_m2+' m²':'—'}</td>
                    <td style={{ padding:'10px 14px', color:'#666' }}>{b.urun_tipi||'—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FİNANS RAPORU */}
      {aktifRapor === 'finans' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            {[
              { l:'Toplam Harcama', v:toplamH, c:'#c62828', s:'-' },
              { l:'Toplam Gelir', v:toplamG, c:'#2e7d32', s:'+' },
              { l:'Net Kar/Zarar', v:toplamG-toplamH, c:toplamG>=toplamH?'#2e7d32':'#c62828', s:'' },
            ].map(k => (
              <div key={k.l} style={{ background:'white', borderRadius:14, border:'1px solid #eee', padding:18 }}>
                <p style={{ color:'#888', fontSize:13, margin:'0 0 4px' }}>{k.l}</p>
                <p style={{ fontSize:22, fontWeight:'bold', color:k.c, margin:0 }}>
                  {k.v<0?'-':k.s}₺{Math.abs(k.v).toLocaleString('tr-TR')}
                </p>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { baslik:'Harcamalar', veri: veri.harcamalar, isGelir:false,
                sutunlar:['Tarih','Kategori','Miktar (TL)','Aciklama'],
                satirlar: veri.harcamalar.map((h:any) => [h.tarih, h.kategori, h.miktar, h.aciklama||'']) },
              { baslik:'Gelirler', veri: veri.gelirler, isGelir:true,
                sutunlar:['Tarih','Urun','Gelir (TL)','Miktar (kg)'],
                satirlar: veri.gelirler.map((g:any) => [g.tarih, g.urun, g.gelir, g.miktar_kg||'']) },
            ].map(({ baslik, veri: liste, isGelir, sutunlar, satirlar }) => (
              <div key={baslik} style={{ background:'white', borderRadius:16, border:'1px solid #eee', padding:20 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:14 }}>
                  <h3 style={{ margin:0, fontSize:16, fontWeight:600 }}>{baslik}</h3>
                  <button onClick={() => csvIndir(baslik.toLowerCase(), sutunlar, satirlar)}
                    style={{ background:'#e8f5e9', color:'#2e7d32', border:'none', borderRadius:8, padding:'6px 14px', cursor:'pointer', fontSize:13 }}>
                    ⬇️ CSV
                  </button>
                </div>
                {liste.slice(0,8).map((item:any) => (
                  <div key={item.id} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid #f5f5f5', fontSize:14 }}>
                    <div>
                      <p style={{ margin:0, fontWeight:500 }}>{isGelir ? item.urun : (item.aciklama||item.kategori)}</p>
                      <p style={{ margin:'2px 0 0', fontSize:12, color:'#888' }}>{item.tarih}</p>
                    </div>
                    <p style={{ color:isGelir?'#2e7d32':'#c62828', fontWeight:'bold', margin:0 }}>
                      {isGelir?'+':'-'}₺{Number(isGelir?item.gelir:item.miktar).toLocaleString('tr-TR')}
                    </p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* OPERASYON RAPORU */}
      {aktifRapor === 'operasyon' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))', gap:12 }}>
            {Object.entries(opTipler).map(([tip, sayi]) => (
              <div key={tip} style={{ background:'white', borderRadius:14, border:'1px solid #eee', padding:16, textAlign:'center' }}>
                <p style={{ fontSize:28, margin:'0 0 6px' }}>{{ sulama:'💧',ilaclama:'🧪',gübreleme:'🌱',budama:'✂️',hasat:'🌾',diger:'📋' }[tip]||'📋'}</p>
                <p style={{ fontSize:20, fontWeight:'bold', margin:'0 0 2px' }}>{sayi}</p>
                <p style={{ fontSize:12, color:'#888', margin:0, textTransform:'capitalize' }}>{tip}</p>
              </div>
            ))}
          </div>

          <div style={{ background:'white', borderRadius:16, border:'1px solid #eee', padding:20 }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:14 }}>
              <h3 style={{ margin:0, fontSize:16, fontWeight:600 }}>Tum Operasyonlar ({veri.operasyonlar.length})</h3>
              <button onClick={() => csvIndir('operasyonlar',
                ['Tarih','Bahce','Tip','Maliyet (TL)','Tamamlandi','Notlar'],
                veri.operasyonlar.map((o:any) => [o.tarih, o.bahceler?.ad, o.tip, o.maliyet||0, o.tamamlandi?'Evet':'Hayir', o.notlar||'']))}
                style={{ background:'#e8f5e9', color:'#2e7d32', border:'none', borderRadius:8, padding:'6px 14px', cursor:'pointer', fontSize:13 }}>
                ⬇️ CSV Indir
              </button>
            </div>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
              <thead><tr style={{ background:'#f9f9f9' }}>
                {['Tarih','Bahce','Tip','Maliyet','Durum'].map(h => <th key={h} style={{ textAlign:'left', padding:'10px 14px', fontSize:12, color:'#888', fontWeight:600, textTransform:'uppercase' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {veri.operasyonlar.map((op:any) => (
                  <tr key={op.id} style={{ borderTop:'1px solid #f0f0f0' }}>
                    <td style={{ padding:'10px 14px', color:'#666' }}>{op.tarih}</td>
                    <td style={{ padding:'10px 14px', fontWeight:500 }}>{op.bahceler?.ad||'—'}</td>
                    <td style={{ padding:'10px 14px', color:'#666', textTransform:'capitalize' }}>{op.tip}</td>
                    <td style={{ padding:'10px 14px', color:'#666' }}>{op.maliyet?'₺'+op.maliyet:'—'}</td>
                    <td style={{ padding:'10px 14px' }}>
                      <span style={{ background:op.tamamlandi?'#e8f5e9':'#fff8e1', color:op.tamamlandi?'#2e7d32':'#e65100', padding:'3px 10px', borderRadius:20, fontSize:12, fontWeight:500 }}>
                        {op.tamamlandi ? '✅ Tamamlandi' : '⏳ Bekliyor'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
`)

// ─── 6. PWA MANIFEST ─────────────────────────────────────────────────────────
yaz('public/manifest.json', JSON.stringify({
  name: 'Akilli Bahce',
  short_name: 'Bahce',
  description: 'Tarim Yonetim Sistemi',
  start_url: '/dashboard',
  display: 'standalone',
  background_color: '#2f3d22',
  theme_color: '#547136',
  orientation: 'portrait-primary',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable any' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable any' },
  ],
  categories: ['productivity', 'lifestyle'],
  screenshots: [],
}, null, 2))

// ─── 7. NEXT.JS CONFIG - PWA headers ─────────────────────────────────────────
yaz('next.config.js', `/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      {
        source: '/manifest.json',
        headers: [{ key: 'Content-Type', value: 'application/manifest+json' }],
      },
    ]
  },
}
module.exports = nextConfig
`)

// ─── 8. APP LAYOUT - manifest link ────────────────────────────────────────────
yaz('app/layout.tsx', `import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Akilli Bahce', template: '%s | Akilli Bahce' },
  description: 'Bahcenizi, bitkilerinizi ve tarimsal operasyonlarinizi kolayca yonetin.',
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  themeColor: '#547136',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#547136" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Akilli Bahce" />
      </head>
      <body style={{ margin: 0, fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif' }}>
        {children}
      </body>
    </html>
  )
}
`)

yaz('app/globals.css', `* { box-sizing: border-box; }
body { margin: 0; }
a { text-decoration: none; }
input, select, textarea, button { font-family: inherit; }
`)

// ─── 9. SIDEBAR GÜNCELLENDİ - yeni sayfalar eklendi ──────────────────────────
yaz('components/layout/Sidebar.tsx', `'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { href: '/dashboard',    label: '🏠', tam: 'Genel Bakis' },
  { href: '/bahce',        label: '🌳', tam: 'Bahcelerim' },
  { href: '/bitki',        label: '🌱', tam: 'Bitkiler' },
  { href: '/operasyon',    label: '📋', tam: 'Operasyonlar' },
  { href: '/takvim',       label: '📅', tam: 'Takvim' },
  { href: '/finans',       label: '💰', tam: 'Finanslar' },
  { href: '/rapor',        label: '📊', tam: 'Raporlar' },
  { href: '/ai-danisman',  label: '✨', tam: 'AI Danisман' },
  { href: '/bildirim',     label: '🔔', tam: 'Bildirimler' },
  { href: '/qr',           label: '🔲', tam: 'QR Kodlar' },
]

export function Sidebar() {
  const pathname = usePathname()
  const [acik, setAcik] = useState(false)

  const cikis = async () => {
    await createClient().auth.signOut()
    window.location.href = '/auth/login'
  }

  const NavItem = ({ href, label, tam }: any) => {
    const aktif = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
    return (
      <Link href={href} onClick={() => setAcik(false)} title={tam}
        style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
          borderRadius: 12, textDecoration: 'none', fontSize: 14, fontWeight: aktif ? 600 : 400,
          color: aktif ? 'white' : '#9dbf85',
          background: aktif ? '#547136' : 'transparent',
          transition: 'all 0.15s',
        }}>
        <span style={{ fontSize: 18, flexShrink: 0 }}>{label}</span>
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>{tam}</span>
      </Link>
    )
  }

  const SidebarContent = () => (
    <>
      <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid #3d5230' }}>
        <p style={{ color: 'white', fontSize: 18, fontWeight: 'bold', margin: 0 }}>🌿 Akilli Bahce</p>
        <p style={{ color: '#8aab6e', fontSize: 11, margin: '3px 0 0' }}>Tarim Yonetim Sistemi</p>
      </div>
      <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
        {NAV.map(n => <NavItem key={n.href} {...n} />)}
      </nav>
      <div style={{ padding: '12px 8px', borderTop: '1px solid #3d5230' }}>
        <Link href="/profil" onClick={() => setAcik(false)}
          style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 14px', borderRadius:12, color:'#9dbf85', textDecoration:'none', fontSize:14 }}>
          <span style={{ fontSize:18 }}>👤</span> Profilim
        </Link>
        <button onClick={cikis}
          style={{ width:'100%', display:'flex', alignItems:'center', gap:12, padding:'10px 14px', borderRadius:12, color:'#f87171', background:'none', border:'none', cursor:'pointer', fontSize:14 }}>
          <span style={{ fontSize:18 }}>🚪</span> Cikis Yap
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop */}
      <aside style={{ width: 220, minHeight: '100vh', background: '#2f3d22', display: 'flex', flexDirection: 'column', flexShrink: 0 }} className="sidebar-desktop">
        <SidebarContent />
      </aside>

      {/* Mobile topbar */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: '#2f3d22', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px' }} className="sidebar-mobile-bar">
        <span style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>🌿 Akilli Bahce</span>
        <button onClick={() => setAcik(true)} style={{ background: 'none', border: 'none', color: 'white', fontSize: 24, cursor: 'pointer', padding: 0 }}>☰</button>
      </div>

      {/* Mobile drawer */}
      {acik && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }} onClick={() => setAcik(false)} />
          <aside style={{ position: 'relative', width: 240, background: '#2f3d22', display: 'flex', flexDirection: 'column', height: '100%', boxShadow: '4px 0 20px rgba(0,0,0,0.3)' }}>
            <button onClick={() => setAcik(false)} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: 'white', fontSize: 20, cursor: 'pointer' }}>✕</button>
            <SidebarContent />
          </aside>
        </div>
      )}

      <style>{\`
        @media (max-width: 768px) {
          .sidebar-desktop { display: none !important; }
        }
        @media (min-width: 769px) {
          .sidebar-mobile-bar { display: none !important; }
        }
      \`}</style>
    </>
  )
}
`)

// ─── 10. TÜM LAYOUT'LARA MOBILE PADDING ──────────────────────────────────────
const layout = `import { Sidebar } from '@/components/layout/Sidebar'
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'auto', background: '#f8f7f4', paddingTop: 0 }}>
        <div style={{ padding: '16px 20px', paddingTop: '70px' }} className="main-content">
          {children}
        </div>
      </main>
      <style>{\`
        @media (min-width: 769px) {
          .main-content { padding-top: 16px !important; }
        }
      \`}</style>
    </div>
  )
}
`
for (const d of ['dashboard','bahce','bitki','operasyon','finans','profil','ai-danisman','qr','pro','admin','takvim','rapor','bildirim']) {
  yaz(`app/${d}/layout.tsx`, layout)
}

console.log('\n✅ TUM OZELLIKLER EKLENDI!')
console.log('1. AI Danisман - Anthropic API entegrasyonu')
console.log('2. Bildirimler - Otomatik uyarilar')
console.log('3. Takvim - Operasyonlari takvimde gor')
console.log('4. Raporlar - Ozet/Finans/Operasyon + CSV export')
console.log('5. PWA - Telefona yuklenebilir uygulama')
console.log('6. Sidebar - Tum yeni sayfalar eklendi')
console.log('\nSimdi:')
console.log('  rmdir /s /q .next')
console.log('  npm run dev')
console.log('\nAI Danisман icin .env.local dosyasina:')
console.log('  ANTHROPIC_API_KEY=sk-ant-...')
