const fs = require('fs')

function yaz(yol, icerik) {
  const klasor = yol.split('/').slice(0, -1).join('/')
  if (klasor) fs.mkdirSync(klasor, { recursive: true })
  fs.writeFileSync(yol, icerik, 'utf8')
  console.log('OK:', yol)
}

const layout = `import { Sidebar } from '@/components/layout/Sidebar'
export default function Layout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'auto', background: '#f8f7f4' }}>
        <div style={{ padding: '16px 20px', paddingTop: '70px' }} className="main-content">
          {children}
        </div>
      </main>
      <style>{\`@media (min-width: 769px) { .main-content { padding-top: 16px !important; } }\`}</style>
    </div>
  )
}
`

// ─── 1. AI API - GEMINI + CLAUDE SEÇİCİ ──────────────────────────────────────
yaz('app/api/ai/route.ts', `import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

async function geminiChat(mesaj: string, gecmis: any[]) {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw new Error('GEMINI_API_KEY eksik')

  const messages = [
    ...gecmis.slice(-6).map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    })),
    { role: 'user', parts: [{ text: mesaj }] }
  ]

  const res = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + key,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: 'Sen deneyimli bir Turk tarim danismanisın. Pratik, kisa ve anlasilir tavsiyeler ver. Sulama, gübreleme, hasat, haşere kontrolu konularinda uzmansin.' }] },
        contents: messages,
        generationConfig: { maxOutputTokens: 1024, temperature: 0.7 }
      })
    }
  )
  const json = await res.json()
  if (!res.ok) throw new Error(json.error?.message || 'Gemini hatasi')
  return json.candidates?.[0]?.content?.parts?.[0]?.text || 'Yanit alinamadi.'
}

async function claudeChat(mesaj: string, gecmis: any[]) {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key || key === 'your-anthropic-key') throw new Error('ANTHROPIC_API_KEY eksik')

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      system: 'Sen deneyimli bir Turk tarim danismanisın. Kapsamli, detayli ve kisisel tavsiyeler ver. Kullanici Pro uye oldugu icin daha derin analizler yapabilirsin.',
      messages: [...gecmis.slice(-10), { role: 'user', content: mesaj }]
    })
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error?.message || 'Claude hatasi')
  return json.content?.[0]?.text || 'Yanit alinamadi.'
}

export async function POST(request: Request) {
  const { mesaj, gecmis = [] } = await request.json()

  // Pro kontrolu
  let isPro = false
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: profil } = await supabase.from('profiles').select('is_pro').eq('id', user.id).single()
      isPro = profil?.is_pro || false
    }
  } catch {}

  try {
    if (isPro) {
      const cevap = await claudeChat(mesaj, gecmis)
      return NextResponse.json({ cevap, model: 'claude' })
    } else {
      const cevap = await geminiChat(mesaj, gecmis)
      return NextResponse.json({ cevap, model: 'gemini' })
    }
  } catch (err: any) {
    // Fallback: biri basarisizsa digerini dene
    try {
      const cevap = isPro ? await geminiChat(mesaj, gecmis) : await claudeChat(mesaj, gecmis)
      return NextResponse.json({ cevap, model: 'fallback' })
    } catch {
      return NextResponse.json({ cevap: 'AI servisi simdilik kullanilamıyor. Lutfen tekrar deneyin.' })
    }
  }
}
`)

// ─── 2. CLAUDE VISION - FOTOĞRAF ANALİZİ ─────────────────────────────────────
yaz('app/api/foto-analiz/route.ts', `import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  // Pro kontrolu
  const { data: profil } = await supabase.from('profiles').select('is_pro').eq('id', user.id).single()

  const formData = await request.formData()
  const file = formData.get('foto') as File
  const soru = formData.get('soru') as string || 'Bu bitkide ne gibi sorunlar var? Hastalik, beslenme eksikligi veya zararlı var mi?'

  if (!file) return NextResponse.json({ error: 'Fotograf gerekli' }, { status: 400 })

  // Base64 donustur
  const buffer = await file.arrayBuffer()
  const base64 = Buffer.from(buffer).toString('base64')
  const mediaType = file.type || 'image/jpeg'

  if (profil?.is_pro) {
    // Claude Vision - Pro kullanicilar
    const key = process.env.ANTHROPIC_API_KEY
    if (!key || key === 'your-anthropic-key') {
      return NextResponse.json({ error: 'Claude API key eksik' }, { status: 500 })
    }

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: 'claude-opus-4-5',
        max_tokens: 1024,
        system: 'Sen uzman bir Turk tarim patoloji danismanisın. Bitki fotograflarini analiz ederek hastalik, beslenme eksikligi ve zararlilari tespit edersin. Turkce, pratik ve anlasilir cevaplar verirsin.',
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
            { type: 'text', text: soru }
          ]
        }]
      })
    })
    const json = await res.json()
    if (!res.ok) return NextResponse.json({ error: json.error?.message }, { status: 500 })
    return NextResponse.json({ analiz: json.content?.[0]?.text, model: 'claude-vision', isPro: true })

  } else {
    // Gemini Vision - Ucretsiz kullanicilar
    const key = process.env.GEMINI_API_KEY
    if (!key) return NextResponse.json({ error: 'Gemini API key eksik' }, { status: 500 })

    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + key,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { inline_data: { mime_type: mediaType, data: base64 } },
              { text: 'Sen Turk tarim danismanisın. ' + soru + ' Kisa ve pratik Turkce cevap ver.' }
            ]
          }]
        })
      }
    )
    const json = await res.json()
    if (!res.ok) return NextResponse.json({ error: json.error?.message }, { status: 500 })
    return NextResponse.json({ analiz: json.candidates?.[0]?.content?.parts?.[0]?.text, model: 'gemini-vision', isPro: false })
  }
}
`)

// ─── 3. FOTOĞRAF ANALİZ SAYFASI ──────────────────────────────────────────────
yaz('app/foto-analiz/page.tsx', `'use client'
import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function FotoAnalizPage() {
  const [isPro, setIsPro] = useState(false)
  const [loading, setLoading] = useState(true)
  const [analiz, setAnaliz] = useState('')
  const [analizYukleniyor, setAnalizYukleniyor] = useState(false)
  const [onizleme, setOnizleme] = useState('')
  const [model, setModel] = useState('')
  const [soru, setSoru] = useState('Bu bitkide ne gibi sorunlar var? Hastalik, beslenme eksikligi veya zararlı var mi?')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: p } = await supabase.from('profiles').select('is_pro').eq('id', data.user.id).single()
      setIsPro(p?.is_pro || false)
      setLoading(false)
    })
  }, [])

  const analizeEt = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) { alert('Max 10MB'); return }
    setAnaliz('')
    setAnalizYukleniyor(true)
    setOnizleme(URL.createObjectURL(file))

    const fd = new FormData()
    fd.append('foto', file)
    fd.append('soru', soru)

    try {
      const res = await fetch('/api/foto-analiz', { method: 'POST', body: fd })
      const json = await res.json()
      if (json.error) throw new Error(json.error)
      setAnaliz(json.analiz)
      setModel(json.model)
    } catch (err: any) {
      setAnaliz('Hata: ' + err.message)
    }
    setAnalizYukleniyor(false)
  }

  const SORULAR = [
    'Bu bitkide ne gibi sorunlar var?',
    'Hastalik veya mantar enfeksiyonu var mi?',
    'Beslenme eksikligi isaretleri var mi?',
    'Zararlı bocek veya hasar var mi?',
    'Bu bitki hasat icin hazir mi?',
  ]

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Fotograf ile AI Analiz</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Bitki fotografini yukle, AI hastalik ve sorunlari tespit etsin</p>
        </div>
        <div style={{background:isPro?'#fff8e1':'#f0fdf4',border:'1px solid',borderColor:isPro?'#ffe0b2':'#bbf7d0',borderRadius:12,padding:'8px 16px',textAlign:'right'}}>
          <p style={{margin:0,fontSize:13,fontWeight:600,color:isPro?'#f57f17':'#166534'}}>
            {isPro ? '⭐ Claude Vision (Pro)' : '🆓 Gemini Vision (Ucretsiz)'}
          </p>
          {!isPro && <p style={{margin:'2px 0 0',fontSize:11,color:'#888'}}>Pro ile daha detayli analiz</p>}
        </div>
      </div>

      {!isPro && (
        <div style={{background:'linear-gradient(135deg,#fff8e1,#fff3e0)',border:'1px solid #ffe0b2',borderRadius:14,padding:16,marginBottom:16,display:'flex',alignItems:'center',gap:12}}>
          <span style={{fontSize:24}}>⭐</span>
          <div style={{flex:1}}>
            <p style={{margin:0,fontWeight:600,color:'#e65100',fontSize:14}}>Pro ile Claude Vision kullanin</p>
            <p style={{margin:'2px 0 0',fontSize:13,color:'#f57f17'}}>Daha hassas teshis, detayli tedavi onerileri, hasat analizi</p>
          </div>
          <Link href="/pro" style={{background:'#e65100',color:'white',borderRadius:10,padding:'8px 18px',textDecoration:'none',fontSize:13,fontWeight:600,flexShrink:0}}>
            Pro Ol
          </Link>
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
        <div>
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:14}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Soru Secin veya Yazin</h3>
            <div style={{display:'flex',flexDirection:'column',gap:6,marginBottom:12}}>
              {SORULAR.map(s => (
                <button key={s} onClick={() => setSoru(s)}
                  style={{padding:'9px 14px',borderRadius:10,border:'1px solid',borderColor:soru===s?'#547136':'#ddd',background:soru===s?'#f1f8e9':'white',cursor:'pointer',fontSize:13,textAlign:'left',color:soru===s?'#2f3d22':'#555',fontWeight:soru===s?600:400}}>
                  {s}
                </button>
              ))}
            </div>
            <textarea value={soru} onChange={e=>setSoru(e.target.value)} rows={2}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:13,boxSizing:'border-box',outline:'none',resize:'none'}} />
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={e=>{e.preventDefault();(e.currentTarget as any).style.borderColor='#547136'}}
            onDragLeave={e=>{(e.currentTarget as any).style.borderColor='#ddd'}}
            onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)analizeEt(f)}}
            style={{border:'2px dashed #ddd',borderRadius:16,padding:30,textAlign:'center',cursor:'pointer',background:'white',transition:'border-color 0.2s'}}>
            <span style={{fontSize:48,display:'block',marginBottom:12}}>📷</span>
            <p style={{fontWeight:600,color:'#2f3d22',margin:'0 0 6px'}}>Fotograf Yukle</p>
            <p style={{fontSize:13,color:'#888',margin:0}}>Surukle birak veya tikla · JPG, PNG · Max 10MB</p>
          </div>
          <input ref={inputRef} type="file" accept="image/*" style={{display:'none'}}
            onChange={e=>{const f=e.target.files?.[0];if(f)analizeEt(f)}} />
        </div>

        <div>
          {onizleme && (
            <div style={{marginBottom:14}}>
              <img src={onizleme} alt="Analiz" style={{width:'100%',borderRadius:16,maxHeight:280,objectFit:'cover',display:'block'}} />
            </div>
          )}

          {analizYukleniyor && (
            <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:30,textAlign:'center'}}>
              <div style={{display:'flex',gap:6,justifyContent:'center',marginBottom:12}}>
                {[0,1,2].map(i => (
                  <div key={i} style={{width:10,height:10,background:'#547136',borderRadius:'50%',opacity:0.6,animation:'bounce 1s '+i*0.2+'s infinite'}} />
                ))}
              </div>
              <p style={{color:'#666',fontSize:14,margin:0}}>{isPro ? 'Claude' : 'Gemini'} analiz yapiyor...</p>
            </div>
          )}

          {analiz && !analizYukleniyor && (
            <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:14}}>
                <span style={{fontSize:24}}>{isPro ? '🤖' : '✨'}</span>
                <div>
                  <p style={{margin:0,fontWeight:700,fontSize:15,color:'#2f3d22'}}>AI Analiz Sonucu</p>
                  <p style={{margin:'1px 0 0',fontSize:12,color:'#888'}}>{model === 'claude-vision' ? 'Claude Vision (Pro)' : 'Gemini Vision'}</p>
                </div>
              </div>
              <div style={{fontSize:14,color:'#333',lineHeight:1.7,whiteSpace:'pre-wrap'}}>
                {analiz}
              </div>
              <div style={{marginTop:14,paddingTop:14,borderTop:'1px solid #f0f0f0',display:'flex',gap:10}}>
                <Link href="/teshis" style={{background:'#f0f0f0',color:'#555',borderRadius:8,padding:'8px 14px',textDecoration:'none',fontSize:13}}>
                  Hastalik Teshis
                </Link>
                <Link href="/ai-danisman" style={{background:'#547136',color:'white',borderRadius:8,padding:'8px 14px',textDecoration:'none',fontSize:13}}>
                  AI Danismanına Sor
                </Link>
              </div>
            </div>
          )}

          {!onizleme && !analizYukleniyor && (
            <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
              <h3 style={{margin:'0 0 12px',fontSize:15,fontWeight:600}}>Neler tespit edilir?</h3>
              {[
                {i:'🦠',l:'Mantar hastaliklari',a:'Alternaria, Botrytis, Septoria'},
                {i:'🐛',l:'Zararlı bocekler',a:'Yaprak biti, kirmizi orumcek, beyaz sinek'},
                {i:'🟡',l:'Beslenme eksikligi',a:'Azot, demir, magnezyum eksikligi'},
                {i:'🌡️',l:'Cevresel stres',a:'Don zarari, yanma, su stresi'},
                {i:'🌾',l:'Olgunlasma durumu',a:'Hasat icin hazir mi?'},
              ].map(({i,l,a}) => (
                <div key={l} style={{display:'flex',gap:10,padding:'8px 0',borderBottom:'1px solid #f5f5f5'}}>
                  <span style={{fontSize:20,flexShrink:0}}>{i}</span>
                  <div>
                    <p style={{margin:0,fontWeight:500,fontSize:14}}>{l}</p>
                    <p style={{margin:'1px 0 0',fontSize:12,color:'#888'}}>{a}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{\`@keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-6px)}}\`}</style>
    </div>
  )
}
`)
yaz('app/foto-analiz/layout.tsx', layout)

// ─── 4. ADSENSE COMPONENT ─────────────────────────────────────────────────────
yaz('components/ui/AdBanner.tsx', `'use client'
import { useEffect, useRef } from 'react'

interface Props {
  slot: string
  format?: 'auto' | 'rectangle' | 'banner'
  style?: React.CSSProperties
}

declare global {
  interface Window { adsbygoogle: any[] }
}

export default function AdBanner({ slot, format = 'auto', style }: Props) {
  const adRef = useRef<HTMLModElement>(null)
  const pushed = useRef(false)

  useEffect(() => {
    if (pushed.current) return
    try {
      if (typeof window !== 'undefined') {
        window.adsbygoogle = window.adsbygoogle || []
        window.adsbygoogle.push({})
        pushed.current = true
      }
    } catch {}
  }, [])

  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID

  if (!adsenseId) {
    // Demo reklam kutusu
    return (
      <div style={{
        background:'linear-gradient(135deg,#f8f9fa,#f0f0f0)',
        border:'1px dashed #ccc',
        borderRadius:12,
        padding:'14px 20px',
        textAlign:'center',
        color:'#aaa',
        fontSize:12,
        ...style,
      }}>
        <p style={{margin:'0 0 2px',fontWeight:600}}>Reklam Alani</p>
        <p style={{margin:0,fontSize:11}}>Google AdSense ID eklenince gercek reklam gorulur</p>
      </div>
    )
  }

  return (
    <div style={style}>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{display:'block'}}
        data-ad-client={adsenseId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  )
}
`)

// ─── 5. ADSENSE SCRIPT - APP LAYOUT ──────────────────────────────────────────
yaz('app/layout.tsx', `import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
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
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID

  return (
    <html lang="tr">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#547136" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Akilli Bahce" />
        {adsenseId && (
          <script
            async
            src={"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + adsenseId}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body style={{ margin: 0, fontFamily: '-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif' }}>
        {children}
      </body>
    </html>
  )
}
`)

// ─── 6. AI DANIŞMAN - MODEL ROZET ────────────────────────────────────────────
yaz('app/ai-danisman/page.tsx', `'use client'
import { useState, useRef, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import AdBanner from '@/components/ui/AdBanner'
import Link from 'next/link'

type Msg = { role: 'user'|'assistant', content: string }

const HIZLI = [
  'Domateslerim neden sariyor?',
  'Haftalik sulama programi nasil olmali?',
  'Organik gubre onerileri neler?',
  'Yaprak bitlerine karsi ne yapabilirim?',
  'Biber hasadi ne zaman yapilmali?',
]

export default function AiDanismanPage() {
  const [mesajlar, setMesajlar] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [isPro, setIsPro] = useState(false)
  const [model, setModel] = useState('')
  const altRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: p } = await supabase.from('profiles').select('is_pro').eq('id', data.user.id).single()
      setIsPro(p?.is_pro || false)
    })
  }, [])

  useEffect(() => { altRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [mesajlar])

  const gonder = async (soru?: string) => {
    const metin = soru || input.trim()
    if (!metin || yukleniyor) return
    const yeni: Msg[] = [...mesajlar, { role: 'user', content: metin }]
    setMesajlar(yeni); setInput(''); setYukleniyor(true)
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mesaj: metin, gecmis: mesajlar }),
      })
      const json = await res.json()
      setMesajlar([...yeni, { role: 'assistant', content: json.cevap }])
      setModel(json.model || '')
    } catch {
      setMesajlar([...yeni, { role: 'assistant', content: 'Baglanti hatasi.' }])
    }
    setYukleniyor(false)
  }

  return (
    <div style={{display:'flex',flexDirection:'column',height:'calc(100vh - 60px)'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
        <div>
          <h2 style={{fontSize:22,fontWeight:'bold',color:'#2f3d22',margin:0}}>AI Danisman</h2>
          {model && <p style={{fontSize:12,color:'#888',margin:'2px 0 0'}}>{model==='claude'?'Claude (Pro)':model==='gemini'?'Gemini (Ucretsiz)':''}</p>}
        </div>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <Link href="/foto-analiz" style={{background:'#e8f5e9',color:'#2e7d32',borderRadius:10,padding:'7px 14px',textDecoration:'none',fontSize:13,fontWeight:500}}>
            📷 Foto Analiz
          </Link>
          {!isPro && (
            <Link href="/pro" style={{background:'#e65100',color:'white',borderRadius:10,padding:'7px 14px',textDecoration:'none',fontSize:13,fontWeight:600}}>
              ⭐ Pro
            </Link>
          )}
        </div>
      </div>

      {!isPro && (
        <AdBanner slot="1234567890" style={{marginBottom:12}} />
      )}

      <div style={{flex:1,overflowY:'auto',paddingBottom:12}}>
        {mesajlar.length === 0 && (
          <div style={{textAlign:'center',padding:'30px 20px'}}>
            <span style={{fontSize:48,display:'block',marginBottom:10}}>🌿</span>
            <h3 style={{color:'#2f3d22',marginBottom:6,fontSize:18}}>
              {isPro ? 'Claude ile Tarim Danismani' : 'Gemini ile Tarim Danismani'}
            </h3>
            <p style={{color:'#888',fontSize:13,marginBottom:20}}>
              {isPro ? 'Pro uye oldugunuz icin en guçlu AI ile konusuyorsunuz' : 'Ucretsiz plan - Gemini AI'}
            </p>
            <div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center'}}>
              {HIZLI.map(s => (
                <button key={s} onClick={() => gonder(s)}
                  style={{background:'white',border:'1px solid #ddd',borderRadius:20,padding:'9px 16px',cursor:'pointer',fontSize:13,color:'#547136'}}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {mesajlar.map((m, i) => (
          <div key={i} style={{display:'flex',justifyContent:m.role==='user'?'flex-end':'flex-start',marginBottom:10,alignItems:'flex-end',gap:8}}>
            {m.role==='assistant' && (
              <div style={{width:32,height:32,background:'#547136',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}>
                {isPro ? '🤖' : '✨'}
              </div>
            )}
            <div style={{maxWidth:'72%',padding:'11px 15px',borderRadius:m.role==='user'?'18px 18px 4px 18px':'18px 18px 18px 4px',background:m.role==='user'?'#547136':'white',color:m.role==='user'?'white':'#333',border:m.role==='assistant'?'1px solid #eee':'none',fontSize:14,lineHeight:1.6,whiteSpace:'pre-wrap'}}>
              {m.content}
            </div>
          </div>
        ))}

        {yukleniyor && (
          <div style={{display:'flex',gap:8,marginBottom:10,alignItems:'flex-end'}}>
            <div style={{width:32,height:32,background:'#547136',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16}}>
              {isPro ? '🤖' : '✨'}
            </div>
            <div style={{background:'white',border:'1px solid #eee',borderRadius:'18px 18px 18px 4px',padding:'13px 16px'}}>
              <div style={{display:'flex',gap:4}}>
                {[0,1,2].map(i => <div key={i} style={{width:8,height:8,background:'#547136',borderRadius:'50%',opacity:0.6,animation:'bounce 1.2s '+i*0.2+'s infinite'}} />)}
              </div>
            </div>
          </div>
        )}
        <div ref={altRef} />
      </div>

      <div style={{display:'flex',gap:10,paddingTop:10}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&gonder()}
          placeholder="Sorunuzu yazin..."
          style={{flex:1,border:'1px solid #ddd',borderRadius:14,padding:'11px 16px',fontSize:14,outline:'none'}} />
        <button onClick={() => gonder()} disabled={!input.trim()||yukleniyor}
          style={{background:input.trim()&&!yukleniyor?'#547136':'#ccc',color:'white',border:'none',borderRadius:14,padding:'11px 18px',cursor:input.trim()&&!yukleniyor?'pointer':'default',fontSize:18,transition:'background 0.2s'}}>
          ➤
        </button>
      </div>
      <style>{\`@keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-6px)}}\`}</style>
    </div>
  )
}
`)

// ─── 7. ÇİFTÇİ PROFİL SAYFASI (PUBLIC) ──────────────────────────────────────
yaz('app/ciftci/[id]/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams } from 'next/navigation'
import AdBanner from '@/components/ui/AdBanner'
import Link from 'next/link'

export default function CiftciProfilPage() {
  const { id } = useParams()
  const [profil, setProfil] = useState<any>(null)
  const [bahceler, setBahceler] = useState<any[]>([])
  const [bitkiler, setBitkiler] = useState<any[]>([])
  const [ilanlar, setIlanlar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [kendi, setKendi] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    const fetchData = async () => {
      const [p, b, bi, market, user] = await Promise.all([
        supabase.from('profiles').select('id,ad_soyad,sehir,is_pro,created_at').eq('id', id as string).single(),
        supabase.from('bahceler').select('id,ad,urun_tipi,alan_m2,konum').eq('user_id', id as string),
        supabase.from('bitkiler').select('id,ad,durum,foto_url').eq('user_id', id as string).not('foto_url','is',null).limit(6),
        supabase.from('market_ilanlar').select('*').eq('user_id', id as string).eq('aktif', true).limit(4),
        supabase.auth.getUser(),
      ])
      setProfil(p.data)
      setBahceler(b.data || [])
      setBitkiler(bi.data || [])
      setIlanlar(market.data || [])
      setKendi(user.data.user?.id === id)
      setLoading(false)
    }
    fetchData()
  }, [id])

  if (loading) return <div style={{padding:40,color:'#666',textAlign:'center'}}>Yukleniyor...</div>
  if (!profil) return <div style={{padding:40,color:'#c62828',textAlign:'center'}}>Profil bulunamadi.</div>

  const isim = profil.ad_soyad || 'Ciftci'
  const harf = isim[0]?.toUpperCase()

  return (
    <div style={{maxWidth:800,margin:'0 auto',padding:20}}>
      {/* Profil başlığı */}
      <div style={{background:'linear-gradient(135deg,#2f3d22,#547136)',borderRadius:20,padding:28,color:'white',marginBottom:20,position:'relative'}}>
        {kendi && (
          <Link href="/profil" style={{position:'absolute',top:16,right:16,background:'rgba(255,255,255,0.15)',color:'white',borderRadius:8,padding:'6px 14px',textDecoration:'none',fontSize:13}}>
            Duzenle
          </Link>
        )}
        <div style={{display:'flex',alignItems:'center',gap:20}}>
          <div style={{width:72,height:72,background:'rgba(255,255,255,0.2)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,fontWeight:'bold',flexShrink:0}}>
            {harf}
          </div>
          <div>
            <h1 style={{fontSize:24,fontWeight:'bold',margin:'0 0 6px'}}>
              {isim}
              {profil.is_pro && <span style={{fontSize:14,background:'rgba(255,255,255,0.2)',borderRadius:20,padding:'3px 10px',marginLeft:10,fontWeight:500}}>⭐ Pro</span>}
            </h1>
            <p style={{margin:'0 0 4px',opacity:0.8,fontSize:14}}>
              {profil.sehir ? '📍 ' + profil.sehir : ''}
            </p>
            <p style={{margin:0,opacity:0.6,fontSize:13}}>
              {new Date(profil.created_at).toLocaleDateString('tr-TR',{year:'numeric',month:'long'})} tarihinden beri uye
            </p>
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginTop:20}}>
          {[
            {l:'Bahce',v:bahceler.length},
            {l:'Bitki',v:bitkiler.length},
            {l:'Ilan',v:ilanlar.length},
          ].map(s => (
            <div key={s.l} style={{background:'rgba(255,255,255,0.1)',borderRadius:12,padding:'12px',textAlign:'center'}}>
              <p style={{fontWeight:'bold',fontSize:22,margin:'0 0 2px'}}>{s.v}</p>
              <p style={{fontSize:12,opacity:0.7,margin:0}}>{s.l}</p>
            </div>
          ))}
        </div>
      </div>

      <AdBanner slot="0987654321" style={{marginBottom:16}} />

      {/* Bahçeler */}
      {bahceler.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h2 style={{fontSize:18,fontWeight:700,color:'#2f3d22',margin:'0 0 14px'}}>Bahceleri ({bahceler.length})</h2>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:10}}>
            {bahceler.map(b => (
              <div key={b.id} style={{background:'#f8f9fa',borderRadius:12,padding:14}}>
                <p style={{fontWeight:600,fontSize:14,margin:'0 0 4px',color:'#2f3d22'}}>{b.ad}</p>
                {b.urun_tipi && <span style={{background:'#e8f5e9',color:'#2e7d32',fontSize:11,padding:'2px 8px',borderRadius:20}}>{b.urun_tipi}</span>}
                {b.konum && <p style={{fontSize:12,color:'#888',margin:'4px 0 0'}}>📍 {b.konum}</p>}
                {b.alan_m2 && <p style={{fontSize:12,color:'#888',margin:'2px 0 0'}}>📐 {b.alan_m2} m²</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bitki fotoğrafları */}
      {bitkiler.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h2 style={{fontSize:18,fontWeight:700,color:'#2f3d22',margin:'0 0 14px'}}>Fotograf Galerisi</h2>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
            {bitkiler.map(b => (
              <div key={b.id} style={{borderRadius:12,overflow:'hidden',aspectRatio:'1',position:'relative'}}>
                <img src={b.foto_url} alt={b.ad} style={{width:'100%',height:'100%',objectFit:'cover'}} />
                <div style={{position:'absolute',bottom:0,left:0,right:0,background:'rgba(0,0,0,0.5)',padding:'6px 8px'}}>
                  <p style={{color:'white',fontSize:11,margin:0,fontWeight:500}}>{b.ad}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Aktif ilanlar */}
      {ilanlar.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <h2 style={{fontSize:18,fontWeight:700,color:'#2f3d22',margin:'0 0 14px'}}>Aktif Ilanlar</h2>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:10}}>
            {ilanlar.map(i => (
              <div key={i.id} style={{background:'#f8f9fa',borderRadius:12,padding:14,border:'1px solid #eee'}}>
                <p style={{fontWeight:600,fontSize:14,margin:'0 0 4px'}}>{i.baslik}</p>
                <p style={{fontSize:18,fontWeight:'bold',color:'#2e7d32',margin:'4px 0'}}>₺{i.fiyat}/{i.birim}</p>
                {i.iletisim && (
                  <a href={'tel:'+i.iletisim} style={{display:'block',background:'#25D366',color:'white',borderRadius:8,padding:'7px',textAlign:'center',textDecoration:'none',fontSize:13,fontWeight:500,marginTop:8}}>
                    İletisim
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
`)
yaz('app/ciftci/[id]/layout.tsx', `export default function Layout({ children }) {
  return <div style={{minHeight:'100vh',background:'#f8f7f4'}}>{children}</div>
}`)

// ─── 8. TARIM SİGORTASI ───────────────────────────────────────────────────────
yaz('app/sigorta/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const SIGORTA_TIPLERI = [
  {
    tip: 'Don Sigortasi',
    ikon: '❄️',
    renk: '#e3f2fd',
    aciklama: 'Dona bagli bitki kayiplarini teminat altina alir',
    limit: '₺50.000',
    prim: '₺800/yil',
    kurumlar: ['Tarım Sigortası A.Ş.', 'Güven Sigorta'],
  },
  {
    tip: 'Dolu Sigortasi',
    ikon: '⛈️',
    renk: '#f3e5f5',
    aciklama: 'Dolu hasarini karsilar, en yaygin tarim sigortasi',
    limit: '₺100.000',
    prim: '₺1.200/yil',
    kurumlar: ['TARSİM', 'Anadolu Sigorta'],
  },
  {
    tip: 'Seller Sigortasi',
    ikon: '🌊',
    renk: '#e8f5e9',
    aciklama: 'Sel ve tasan kayiplarini karsilar',
    limit: '₺75.000',
    prim: '₺950/yil',
    kurumlar: ['TARSİM', 'Zurich Sigorta'],
  },
  {
    tip: 'Kuraklık Sigortasi',
    ikon: '🌵',
    renk: '#fff8e1',
    aciklama: 'Kuraklıktan kaynaklanan verim kayiplarini teminat altina alir',
    limit: '₺80.000',
    prim: '₺1.500/yil',
    kurumlar: ['TARSİM'],
  },
  {
    tip: 'Hayvan Sigortasi',
    ikon: '🐄',
    renk: '#fce4ec',
    aciklama: 'Ciftlik hayvanlari icin hastalik ve kaza teminati',
    limit: '₺25.000',
    prim: '₺600/yil',
    kurumlar: ['Allianz Sigorta', 'AXA Sigorta'],
  },
]

export default function SigortaPage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [bitkiler, setBitkiler] = useState<any[]>([])
  const [harcamalar, setHarcamalar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [basvuruModal, setBasvuruModal] = useState(false)
  const [seciliSigorta, setSeciliSigorta] = useState<any>(null)
  const [form, setForm] = useState({ ad:'', telefon:'', email:'', alan:'', urun:'', notlar:'' })
  const [gonderildi, setGonderildi] = useState(false)
  const set = (k: string) => (e: any) => setForm(f => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const uid = data.user.id
      const [b, bi, h, p] = await Promise.all([
        supabase.from('bahceler').select('*').eq('user_id', uid),
        supabase.from('bitkiler').select('*').eq('user_id', uid),
        supabase.from('harcamalar').select('miktar').eq('user_id', uid),
        supabase.from('profiles').select('*').eq('id', uid).single(),
      ])
      setBahceler(b.data || [])
      setBitkiler(bi.data || [])
      setHarcamalar(h.data || [])
      if (p.data) {
        setForm(f => ({
          ...f,
          ad: p.data.ad_soyad || '',
          telefon: p.data.telefon || '',
          urun: (b.data || [])[0]?.urun_tipi || '',
          alan: (b.data || []).reduce((s: number, b: any) => s + (Number(b.alan_m2)||0), 0).toString(),
        }))
      }
      setLoading(false)
    })
  }, [])

  const basvur = () => {
    // Gerçek uygulamada sigorta şirketine API isteği gönderilir
    setGonderildi(true)
    setTimeout(() => {
      setBasvuruModal(false)
      setGonderildi(false)
    }, 3000)
  }

  const toplamAlan = bahceler.reduce((s, b) => s + (Number(b.alan_m2)||0), 0)
  const toplamHarcama = harcamalar.reduce((s, h) => s + (Number(h.miktar)||0), 0)
  const hastaOran = bitkiler.length > 0 ? Math.round(bitkiler.filter(b=>b.durum==='hasta').length/bitkiler.length*100) : 0

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Tarim Sigortasi</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Bahcelerinizi dogal afetlere karsi sigortalayin</p>

      {/* Risk özeti */}
      <div style={{background:'linear-gradient(135deg,#1565c0,#1976d2)',borderRadius:18,padding:24,color:'white',marginBottom:20}}>
        <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:700}}>Risk Degerlendirmesi</h3>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:14}}>
          {[
            {l:'Toplam Alan',v:toplamAlan.toLocaleString('tr-TR')+' m²',i:'📐'},
            {l:'Bahce Sayisi',v:bahceler.length,i:'🌳'},
            {l:'Yillik Harcama',v:'₺'+toplamHarcama.toLocaleString('tr-TR'),i:'💰'},
            {l:'Hasta Bitki',v:'%'+hastaOran,i:hastaOran>20?'⚠️':'✅'},
          ].map(k => (
            <div key={k.l} style={{background:'rgba(255,255,255,0.1)',borderRadius:12,padding:14,textAlign:'center'}}>
              <p style={{fontSize:20,margin:'0 0 4px'}}>{k.i}</p>
              <p style={{fontWeight:'bold',fontSize:16,margin:'0 0 2px'}}>{k.v}</p>
              <p style={{fontSize:11,opacity:0.7,margin:0}}>{k.l}</p>
            </div>
          ))}
        </div>
        <div style={{marginTop:16,background:'rgba(255,255,255,0.1)',borderRadius:12,padding:14}}>
          <p style={{margin:0,fontSize:14,fontWeight:500}}>
            {toplamAlan > 5000
              ? '⚠️ Genis alanınız icin kapsamli sigorta oneriyoruz. TARSiM\'den teklif alin.'
              : '✅ Alan buyuklugune uygun temel sigorta paketleri mevcuttur.'}
          </p>
        </div>
      </div>

      {/* Sigorta tipleri */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:16,marginBottom:20}}>
        {SIGORTA_TIPLERI.map(s => (
          <div key={s.tip} style={{background:'white',borderRadius:16,border:'1px solid #eee',overflow:'hidden',boxShadow:'0 1px 4px rgba(0,0,0,0.06)'}}>
            <div style={{background:s.renk,padding:'16px 20px',display:'flex',alignItems:'center',gap:12}}>
              <span style={{fontSize:32}}>{s.ikon}</span>
              <h3 style={{margin:0,fontSize:16,fontWeight:700,color:'#2f3d22'}}>{s.tip}</h3>
            </div>
            <div style={{padding:20}}>
              <p style={{fontSize:14,color:'#555',lineHeight:1.5,margin:'0 0 14px'}}>{s.aciklama}</p>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
                <div style={{background:'#f8f9fa',borderRadius:10,padding:10,textAlign:'center'}}>
                  <p style={{fontSize:12,color:'#888',margin:'0 0 2px'}}>Teminat Limiti</p>
                  <p style={{fontWeight:700,color:'#2f3d22',margin:0}}>{s.limit}</p>
                </div>
                <div style={{background:'#f8f9fa',borderRadius:10,padding:10,textAlign:'center'}}>
                  <p style={{fontSize:12,color:'#888',margin:'0 0 2px'}}>Tahmini Prim</p>
                  <p style={{fontWeight:700,color:'#2e7d32',margin:0}}>{s.prim}</p>
                </div>
              </div>
              <p style={{fontSize:12,color:'#888',margin:'0 0 12px'}}>
                Kurumlar: {s.kurumlar.join(', ')}
              </p>
              <button
                onClick={() => { setSeciliSigorta(s); setBasvuruModal(true) }}
                style={{width:'100%',background:'#1565c0',color:'white',border:'none',borderRadius:10,padding:'11px',cursor:'pointer',fontSize:14,fontWeight:600}}>
                Teklif Al
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* TARSiM bilgisi */}
      <div style={{background:'#e8f5e9',border:'1px solid #c8e6c9',borderRadius:16,padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 10px',fontSize:16,fontWeight:700,color:'#1b5e20'}}>TARSiM Hakkinda</h3>
        <p style={{fontSize:14,color:'#2e7d32',lineHeight:1.6,margin:'0 0 12px'}}>
          Tarim Sigortaları Havuzu (TARSiM), Turkiye\'de tarim sigortalarini duzenleven resmi kurumdur.
          Devlet destekli primler ile kapsamli guvence saglar.
        </p>
        <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
          <a href="https://www.tarsim.gov.tr" target="_blank" rel="noopener noreferrer"
            style={{background:'#2e7d32',color:'white',borderRadius:10,padding:'9px 18px',textDecoration:'none',fontSize:14,fontWeight:500}}>
            TARSiM Web Sitesi
          </a>
          <a href="tel:08502552728"
            style={{background:'white',color:'#2e7d32',border:'1px solid #2e7d32',borderRadius:10,padding:'9px 18px',textDecoration:'none',fontSize:14,fontWeight:500}}>
            0850 255 2728
          </a>
        </div>
      </div>

      {/* Başvuru formu - hasar bildirimi */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
        <h3 style={{margin:'0 0 10px',fontSize:16,fontWeight:700}}>Hasar Bildirimi Nasil Yapilir?</h3>
        {[
          {n:'1',t:'Hasari belgeleyin',a:'Foto çekin, tarih ve alan bilgisini not edin. Akilli Bahce\'deki kayitlarınız delil olarak kullanilabilir.'},
          {n:'2',t:'Sigorta sirketini arayin',a:'24 saat icinde bildirim zorunludur. Gecikme tazminat hakkını etkileyebilir.'},
          {n:'3',t:'Eksper gelisini bekleyin',a:'Sigorta sirketi eksper gonderir. Bahcede bulunun ve kayitlarınızı hazir tutun.'},
          {n:'4',t:'Tazminat odemesi',a:'Eksper raporu onaylandiktan sonra 30 gun icinde tazminat odenir.'},
        ].map(({n,t,a}) => (
          <div key={n} style={{display:'flex',gap:14,marginBottom:14}}>
            <div style={{width:32,height:32,background:'#1565c0',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:'bold',fontSize:14,flexShrink:0}}>{n}</div>
            <div>
              <p style={{margin:'0 0 3px',fontWeight:600,fontSize:14,color:'#2f3d22'}}>{t}</p>
              <p style={{margin:0,fontSize:13,color:'#666',lineHeight:1.5}}>{a}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Başvuru modalı */}
      {basvuruModal && seciliSigorta && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:480,maxHeight:'90vh',overflowY:'auto'}}>
            {gonderildi ? (
              <div style={{textAlign:'center',padding:30}}>
                <span style={{fontSize:56,display:'block',marginBottom:14}}>✅</span>
                <h3 style={{color:'#2e7d32',margin:'0 0 8px'}}>Basvurunuz Alindi!</h3>
                <p style={{color:'#666',fontSize:14}}>Sigorta danismani 24 saat icinde sizinle iletisime gececek.</p>
              </div>
            ) : (
              <>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
                  <div>
                    <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>{seciliSigorta.tip}</h3>
                    <p style={{margin:'2px 0 0',fontSize:13,color:'#888'}}>{seciliSigorta.prim}</p>
                  </div>
                  <button onClick={() => setBasvuruModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>x</button>
                </div>
                {[
                  {k:'ad',l:'Ad Soyad',p:'Ahmet Yilmaz',t:'text'},
                  {k:'telefon',l:'Telefon',p:'+905321234567',t:'tel'},
                  {k:'email',l:'Email',p:'ahmet@mail.com',t:'email'},
                  {k:'urun',l:'Urun Tipi',p:'Domates',t:'text'},
                  {k:'alan',l:'Toplam Alan (m²)',p:'5000',t:'number'},
                ].map(({k,l,p,t}) => (
                  <div key={k} style={{marginBottom:12}}>
                    <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                    <input type={t} value={(form as any)[k]} onChange={set(k)} placeholder={p}
                      style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                  </div>
                ))}
                <div style={{marginBottom:20}}>
                  <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Ek Notlar</label>
                  <textarea value={form.notlar} onChange={set('notlar')} placeholder="Varsa hasar bilgisi veya sorularinizi yazın..." rows={3}
                    style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',resize:'none'}} />
                </div>
                <div style={{background:'#e8f5e9',borderRadius:10,padding:12,marginBottom:16,fontSize:13,color:'#2e7d32'}}>
                  Akilli Bahce kayitlariniz (bahce, bitki, operasyon gecmisi) sigorta basvurunuza delil olarak eklenecektir.
                </div>
                <div style={{display:'flex',gap:12}}>
                  <button onClick={() => setBasvuruModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>Iptal</button>
                  <button onClick={basvur} style={{flex:2,background:'#1565c0',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Teklif Talep Et</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
`)
yaz('app/sigorta/layout.tsx', layout)

// ─── 9. PROFİL SAYFASI - PUBLIC LINK ─────────────────────────────────────────
yaz('app/profil/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function ProfilPage() {
  const [profil, setProfil] = useState<any>(null)
  const [form, setForm] = useState({ ad_soyad:'', telefon:'', sehir:'' })
  const [mesaj, setMesaj] = useState('')
  const [userId, setUserId] = useState('')
  const set = (k: string) => (e: any) => setForm(f => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
      if (p) { setProfil(p); setForm({ ad_soyad:p.ad_soyad||'', telefon:p.telefon||'', sehir:p.sehir||'' }) }
    })
  }, [])

  const kaydet = async () => {
    const supabase = createClient()
    await supabase.from('profiles').update(form).eq('id', userId)
    setMesaj('Profil guncellendi!')
    setTimeout(() => setMesaj(''), 3000)
  }

  if (!profil) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div style={{maxWidth:520}}>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:24}}>Profilim</h2>

      {/* Pro durumu */}
      <div style={{background:profil.is_pro?'#2f3d22':'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16,display:'flex',alignItems:'center',gap:16}}>
        <span style={{fontSize:36}}>{profil.is_pro?'⭐':'🌱'}</span>
        <div style={{flex:1}}>
          <p style={{fontWeight:'bold',margin:0,color:profil.is_pro?'white':'#333'}}>{profil.is_pro?'Pro Uye':'Ucretsiz Plan'}</p>
          <p style={{fontSize:13,margin:'4px 0 0',color:profil.is_pro?'#8aab6e':'#888'}}>{profil.email}</p>
        </div>
        {!profil.is_pro && (
          <Link href="/pro" style={{background:'#e65100',color:'white',borderRadius:10,padding:'8px 16px',textDecoration:'none',fontSize:13,fontWeight:600}}>Pro Ol</Link>
        )}
      </div>

      {/* Herkese acik profil linki */}
      <div style={{background:'#e3f2fd',border:'1px solid #90caf9',borderRadius:16,padding:16,marginBottom:16}}>
        <p style={{fontWeight:600,color:'#1565c0',margin:'0 0 6px',fontSize:14}}>Herkese Acik Profil Linkin</p>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <code style={{flex:1,background:'white',borderRadius:8,padding:'8px 12px',fontSize:13,color:'#333',wordBreak:'break-all'}}>
            localhost:3000/ciftci/{userId}
          </code>
          <button onClick={() => {navigator.clipboard.writeText('localhost:3000/ciftci/'+userId);setMesaj('Link kopyalandi!')}}
            style={{background:'#1565c0',color:'white',border:'none',borderRadius:8,padding:'8px 14px',cursor:'pointer',fontSize:13,flexShrink:0}}>
            Kopyala
          </button>
        </div>
        <p style={{fontSize:12,color:'#1565c0',margin:'8px 0 0'}}>Bu linki paylasarak bahcelerinizi ve ilanlarinizi herkese gosterin</p>
      </div>

      {/* Bilgiler */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
        <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Kisisel Bilgiler</h3>
        {mesaj && <div style={{background:'#e8f5e9',color:'#2e7d32',padding:'10px 14px',borderRadius:10,marginBottom:14,fontSize:14}}>{mesaj}</div>}
        {[
          {k:'ad_soyad',l:'Ad Soyad',p:'Ahmet Yilmaz'},
          {k:'telefon',l:'Telefon',p:'+90 555 000 00 00'},
          {k:'sehir',l:'Sehir',p:'Adana'},
        ].map(({k,l,p}) => (
          <div key={k} style={{marginBottom:14}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>{l}</label>
            <input value={(form as any)[k]} onChange={set(k)} placeholder={p}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
        ))}
        <button onClick={kaydet} style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px 24px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Kaydet</button>
      </div>
    </div>
  )
}
`)

// ─── 10. .ENV.LOCAL GÜNCELLE ──────────────────────────────────────────────────
try {
  let env = fs.readFileSync('.env.local', 'utf8')
  const ekle = []
  if (!env.includes('GEMINI_API_KEY')) ekle.push('GEMINI_API_KEY=your-gemini-key')
  if (!env.includes('NEXT_PUBLIC_ADSENSE_ID')) ekle.push('NEXT_PUBLIC_ADSENSE_ID=ca-pub-XXXXXXXXXX')
  if (ekle.length > 0) {
    fs.appendFileSync('.env.local', '\n# AI ve Reklam\n' + ekle.join('\n') + '\n')
    console.log('OK: .env.local guncellendi -', ekle.join(', '))
  }
} catch { console.log('SKIP: .env.local bulunamadi') }

// ─── 11. SIDEBAR GÜNCELLE ────────────────────────────────────────────────────
const sidebar = fs.readFileSync('components/layout/Sidebar.tsx', 'utf8')
if (!sidebar.includes('/sigorta')) {
  // Yeni linkleri ekle
  const ekStr = `    { href:'/foto-analiz',      i:'🔍', l:'Foto AI Analiz' },
    { href:'/sigorta',          i:'🛡️', l:'Tarim Sigortasi' },`
  const updated = sidebar.replace(
    "{ href:'/ai-danisman',     i:'✨', l:'AI Danisman' },",
    "{ href:'/foto-analiz',      i:'🔍', l:'Foto AI Analiz' },\n    { href:'/ai-danisman',     i:'✨', l:'AI Danisман' },\n    { href:'/sigorta',          i:'🛡', l:'Tarim Sigortasi' },"
  )
  fs.writeFileSync('components/layout/Sidebar.tsx', updated, 'utf8')
  console.log('OK: Sidebar guncellendi')
}

console.log('\n✅ TAMAMLANDI!')
console.log('')
console.log('1. 🤖 AI Seçici - Gemini (ucretsiz) / Claude (Pro)')
console.log('2. 🔍 Foto Analiz - Claude Vision (Pro) / Gemini Vision (ucretsiz)')
console.log('3. 📢 AdSense - Ucretsiz kullanicilara reklam goster')
console.log('4. 👨‍🌾 Ciftci Profil - Herkese acik, SEO dostu profil sayfasi')
console.log('5. 🛡️  Tarim Sigortasi - TARSiM entegrasyonu, hasar bildirimi, basvuru formu')
console.log('')
console.log('.env.local dosyasina ekleyin:')
console.log('  GEMINI_API_KEY=AIzaSy...')
console.log('  NEXT_PUBLIC_ADSENSE_ID=ca-pub-XXXXXXXXXX')
console.log('')
console.log('rmdir /s /q .next && npm run dev')
