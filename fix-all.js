const fs = require('fs')

function yaz(yol, icerik) {
  const klasor = yol.split('/').slice(0, -1).join('/')
  if (klasor) fs.mkdirSync(klasor, { recursive: true })
  fs.writeFileSync(yol, icerik, 'utf8')
  console.log('OK:', yol)
}

// ─── MIDDLEWARE ──────────────────────────────────────────────────────────────
yaz('middleware.ts', `import { NextResponse } from 'next/server'
export function middleware() { return NextResponse.next() }
export const config = { matcher: [] }
`)

// ─── LIB/SUPABASE/CLIENT ─────────────────────────────────────────────────────
yaz('lib/supabase/client.ts', `import { createBrowserClient } from '@supabase/ssr'
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
`)

// ─── AUTH HOOK ───────────────────────────────────────────────────────────────
yaz('lib/hooks/useAuth.ts', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export function useAuth() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        window.location.href = '/auth/login'
      } else {
        setUser(data.user)
        setLoading(false)
      }
    })
  }, [])

  return { user, loading }
}
`)

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
yaz('components/layout/Sidebar.tsx', `'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { href: '/dashboard',   label: '🏠 Genel Bakis' },
  { href: '/bahce',       label: '🌳 Bahcelerim' },
  { href: '/bitki',       label: '🌱 Bitkiler' },
  { href: '/operasyon',   label: '📋 Operasyonlar' },
  { href: '/finans',      label: '💰 Finanslar' },
  { href: '/ai-danisman', label: '✨ AI Danisман' },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const cikis = async () => {
    await createClient().auth.signOut()
    window.location.href = '/auth/login'
  }

  return (
    <>
      <aside style={{width:220,minHeight:'100vh',background:'#2f3d22',display:'flex',flexDirection:'column',flexShrink:0}}>
        <div style={{padding:'24px 20px',borderBottom:'1px solid #3d5230'}}>
          <p style={{color:'white',fontSize:20,fontWeight:'bold',margin:0}}>🌿 Akilli Bahce</p>
          <p style={{color:'#8aab6e',fontSize:12,margin:'4px 0 0'}}>Tarim Yonetim</p>
        </div>
        <nav style={{flex:1,padding:12,display:'flex',flexDirection:'column',gap:4}}>
          {NAV.map(({ href, label }) => (
            <Link key={href} href={href} style={{
              display:'block', padding:'10px 14px', borderRadius:10,
              color: pathname.startsWith(href) ? 'white' : '#9dbf85',
              background: pathname.startsWith(href) ? '#547136' : 'transparent',
              textDecoration:'none', fontSize:14, fontWeight: pathname.startsWith(href) ? 600 : 400
            }}>{label}</Link>
          ))}
        </nav>
        <div style={{padding:12,borderTop:'1px solid #3d5230'}}>
          <Link href="/profil" style={{display:'block',padding:'10px 14px',color:'#9dbf85',textDecoration:'none',fontSize:14,borderRadius:10}}>👤 Profilim</Link>
          <button onClick={cikis} style={{width:'100%',textAlign:'left',padding:'10px 14px',color:'#f87171',background:'none',border:'none',cursor:'pointer',fontSize:14,borderRadius:10}}>🚪 Cikis Yap</button>
        </div>
      </aside>
    </>
  )
}
`)

// ─── SHARED LAYOUT ───────────────────────────────────────────────────────────
const sharedLayout = `import { Sidebar } from '@/components/layout/Sidebar'
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{display:'flex',minHeight:'100vh'}}>
      <Sidebar />
      <main style={{flex:1,overflow:'auto',background:'#f8f7f4',padding:24}}>
        {children}
      </main>
    </div>
  )
}
`
for (const d of ['dashboard','bahce','bitki','operasyon','finans','profil','ai-danisman','qr','pro','admin']) {
  yaz(`app/${d}/layout.tsx`, sharedLayout)
}

// ─── LOGIN ───────────────────────────────────────────────────────────────────
yaz('app/auth/login/page.tsx', `'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sifre, setSifre] = useState('')
  const [hata, setHata] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)

  const girisYap = async () => {
    if (!email || !sifre) return
    setYukleniyor(true)
    setHata('')
    const { error } = await createClient().auth.signInWithPassword({ email, password: sifre })
    if (error) {
      setHata(error.message.includes('Invalid') ? 'Email veya sifre hatali' : error.message)
      setYukleniyor(false)
    } else {
      window.location.href = '/dashboard'
    }
  }

  return (
    <div style={{minHeight:'100vh',background:'#2f3d22',display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
      <div style={{width:'100%',maxWidth:380}}>
        <div style={{textAlign:'center',marginBottom:32}}>
          <p style={{fontSize:56,margin:0}}>🌿</p>
          <h1 style={{color:'white',fontSize:28,margin:'12px 0 4px',fontWeight:'bold'}}>Akilli Bahce</h1>
          <p style={{color:'#8aab6e',fontSize:14,margin:0}}>Tarim Yonetim Sistemi</p>
        </div>
        <div style={{background:'white',borderRadius:20,padding:28,boxShadow:'0 20px 60px rgba(0,0,0,0.3)'}}>
          {hata && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:16,fontSize:14}}>{hata}</div>}
          <div style={{marginBottom:14}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>E-posta</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
          <div style={{marginBottom:20}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Sifre</label>
            <input type="password" value={sifre} onChange={e=>setSifre(e.target.value)}
              placeholder="••••••••"
              onKeyDown={e=>e.key==='Enter'&&girisYap()}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
          <button onClick={girisYap} disabled={yukleniyor||!email||!sifre}
            style={{width:'100%',background:'#547136',color:'white',border:'none',borderRadius:10,padding:'12px',fontSize:15,fontWeight:600,cursor:'pointer'}}>
            {yukleniyor ? 'Giris yapiliyor...' : 'Giris Yap'}
          </button>
          <p style={{textAlign:'center',marginTop:16,fontSize:14,color:'#666'}}>
            Hesabin yok mu? <Link href="/auth/register" style={{color:'#547136',fontWeight:600}}>Kayit ol</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
`)

// ─── REGISTER ────────────────────────────────────────────────────────────────
yaz('app/auth/register/page.tsx', `'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function RegisterPage() {
  const [form, setForm] = useState({ email:'', sifre:'', ad:'' })
  const [hata, setHata] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  const kayit = async () => {
    setYukleniyor(true)
    setHata('')
    const { error } = await createClient().auth.signUp({ email: form.email, password: form.sifre })
    if (error) { setHata(error.message); setYukleniyor(false) }
    else window.location.href = '/dashboard'
  }

  return (
    <div style={{minHeight:'100vh',background:'#2f3d22',display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
      <div style={{width:'100%',maxWidth:380}}>
        <div style={{textAlign:'center',marginBottom:32}}>
          <p style={{fontSize:56,margin:0}}>🌿</p>
          <h1 style={{color:'white',fontSize:28,margin:'12px 0 4px',fontWeight:'bold'}}>Kayit Ol</h1>
        </div>
        <div style={{background:'white',borderRadius:20,padding:28,boxShadow:'0 20px 60px rgba(0,0,0,0.3)'}}>
          {hata && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:16,fontSize:14}}>{hata}</div>}
          {[
            {k:'ad',label:'Ad Soyad',ph:'Ahmet Yilmaz',type:'text'},
            {k:'email',label:'E-posta',ph:'ornek@mail.com',type:'email'},
            {k:'sifre',label:'Sifre',ph:'En az 6 karakter',type:'password'},
          ].map(({k,label,ph,type})=>(
            <div key={k} style={{marginBottom:14}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>{label}</label>
              <input type={type} value={(form as any)[k]} onChange={set(k)} placeholder={ph}
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
          ))}
          <button onClick={kayit} disabled={yukleniyor}
            style={{width:'100%',background:'#547136',color:'white',border:'none',borderRadius:10,padding:'12px',fontSize:15,fontWeight:600,cursor:'pointer',marginTop:6}}>
            {yukleniyor ? 'Kaydediliyor...' : 'Kayit Ol'}
          </button>
          <p style={{textAlign:'center',marginTop:16,fontSize:14,color:'#666'}}>
            Hesabin var mi? <Link href="/auth/login" style={{color:'#547136',fontWeight:600}}>Giris yap</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
`)

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
yaz('app/dashboard/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [stats, setStats] = useState({ bahce:0, bitki:0, op:0, hasta:0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUser(data.user)
      const uid = data.user.id
      const [b, bi, op, h] = await Promise.all([
        supabase.from('bahceler').select('id',{count:'exact'}).eq('user_id',uid),
        supabase.from('bitkiler').select('id',{count:'exact'}).eq('user_id',uid),
        supabase.from('operasyonlar').select('id',{count:'exact'}).eq('user_id',uid).eq('tamamlandi',false),
        supabase.from('bitkiler').select('id',{count:'exact'}).eq('user_id',uid).eq('durum','hasta'),
      ])
      setStats({ bahce:b.count||0, bitki:bi.count||0, op:op.count||0, hasta:h.count||0 })
      setLoading(false)
    })
  }, [])

  if (loading) return <div style={{padding:40,fontSize:16,color:'#666'}}>Yukleniyor...</div>

  const kartlar = [
    { label:'Bahcelerim', value:stats.bahce, href:'/bahce', renk:'#e8f5e9', ikon:'🌳' },
    { label:'Bitkiler',   value:stats.bitki, href:'/bitki', renk:'#f3e5f5', ikon:'🌱' },
    { label:'Bekleyen Op',value:stats.op,    href:'/operasyon', renk:'#fff8e1', ikon:'📋' },
    { label:'Hasta Bitki',value:stats.hasta, href:'/bitki', renk:'#ffebee', ikon:'🔴' },
  ]

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Genel Bakis</h2>
      <p style={{color:'#888',marginBottom:24,fontSize:14}}>Hos geldiniz, {user?.email}</p>

      {stats.hasta > 0 && (
        <div style={{background:'#ffebee',border:'1px solid #ffcdd2',borderRadius:14,padding:16,marginBottom:20,display:'flex',alignItems:'center',gap:12}}>
          <span style={{fontSize:24}}>⚠️</span>
          <div style={{flex:1}}>
            <p style={{fontWeight:600,color:'#c62828',margin:0}}>{stats.hasta} hasta bitkiniz var!</p>
            <p style={{color:'#e57373',fontSize:13,margin:'2px 0 0'}}>Hemen kontrol edin.</p>
          </div>
          <Link href="/bitki" style={{background:'#c62828',color:'white',padding:'8px 16px',borderRadius:8,textDecoration:'none',fontSize:13}}>Goruntule</Link>
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:16,marginBottom:24}}>
        {kartlar.map(k => (
          <Link key={k.label} href={k.href} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,textDecoration:'none',color:'inherit',display:'block',boxShadow:'0 1px 3px rgba(0,0,0,0.05)'}}>
            <div style={{width:44,height:44,background:k.renk,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,marginBottom:12}}>{k.ikon}</div>
            <p style={{fontSize:26,fontWeight:'bold',color:'#1a1a1a',margin:0}}>{k.value}</p>
            <p style={{fontSize:13,color:'#888',margin:'4px 0 0'}}>{k.label}</p>
          </Link>
        ))}
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:12}}>
        {[
          {href:'/bahce/yeni',label:'Bahce Ekle',ikon:'🌳'},
          {href:'/bitki/yeni',label:'Bitki Ekle',ikon:'🌱'},
          {href:'/operasyon/yeni',label:'Operasyon Ekle',ikon:'📋'},
          {href:'/ai-danisman',label:'AI Danisман',ikon:'✨'},
        ].map(h => (
          <Link key={h.href} href={h.href} style={{background:'#547136',color:'white',borderRadius:12,padding:'14px 16px',textDecoration:'none',display:'block',fontSize:14,fontWeight:500}}>
            {h.ikon} {h.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
`)

// ─── BAHCE ───────────────────────────────────────────────────────────────────
yaz('app/bahce/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function BahcelerPage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      supabase.from('bahceler').select('*').eq('user_id', data.user.id)
        .order('created_at', { ascending: false })
        .then(({ data: d }) => { setBahceler(d||[]); setLoading(false) })
    })
  }, [])

  if (loading) return <div style={{padding:20,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Bahcelerim</h2>
        <Link href="/bahce/yeni" style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,textDecoration:'none',fontWeight:500}}>+ Yeni Bahce</Link>
      </div>
      {bahceler.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:20,border:'1px solid #eee'}}>
          <p style={{fontSize:48,margin:'0 0 16px'}}>🌱</p>
          <h3 style={{color:'#444',margin:'0 0 8px'}}>Henuz bahce yok</h3>
          <p style={{color:'#888',margin:'0 0 20px',fontSize:14}}>Ilk bahcenizi ekleyin.</p>
          <Link href="/bahce/yeni" style={{background:'#547136',color:'white',padding:'10px 24px',borderRadius:10,textDecoration:'none'}}>Bahce Ekle</Link>
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:16}}>
          {bahceler.map(b => (
            <Link key={b.id} href={'/bahce/'+b.id} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,display:'block',textDecoration:'none',color:'inherit',boxShadow:'0 1px 3px rgba(0,0,0,0.05)'}}>
              <div style={{height:4,background:'#547136',borderRadius:4,marginBottom:16}} />
              <h3 style={{fontSize:18,fontWeight:'bold',color:'#2f3d22',margin:'0 0 8px'}}>{b.ad}</h3>
              {b.urun_tipi && <span style={{background:'#e8f5e9',color:'#2e7d32',padding:'2px 10px',borderRadius:20,fontSize:12,fontWeight:500}}>{b.urun_tipi}</span>}
              <div style={{marginTop:12,fontSize:13,color:'#888'}}>
                {b.konum && <p style={{margin:'2px 0'}}>📍 {b.konum}</p>}
                {b.alan_m2 && <p style={{margin:'2px 0'}}>📐 {b.alan_m2} m²</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
`)

// ─── BAHCE YENI ──────────────────────────────────────────────────────────────
yaz('app/bahce/yeni/page.tsx', `'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const URUNLER = ['Domates','Biber','Patlican','Salatalik','Elma','Armut','Portakal','Limon','Uzum','Zeytin','Bugday','Misir','Pamuk','Diger']

export default function YeniBahcePage() {
  const [form, setForm] = useState({ ad:'', konum:'', alan_m2:'', urun_tipi:'', notlar:'' })
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  const kaydet = async () => {
    if (!form.ad.trim()) { setHata('Bahce adi gerekli'); return }
    setYukleniyor(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { window.location.href = '/auth/login'; return }
    const { data, error } = await supabase.from('bahceler').insert({
      user_id: user.id, ad: form.ad, konum: form.konum||null,
      alan_m2: form.alan_m2 ? parseFloat(form.alan_m2) : null,
      urun_tipi: form.urun_tipi||null, notlar: form.notlar||null,
      qr_kod: 'bahce_'+user.id+'_'+Date.now()
    }).select().single()
    if (error) { setHata(error.message); setYukleniyor(false) }
    else window.location.href = '/bahce/'+data.id
  }

  const input = (label:string, k:string, ph:string, type='text') => (
    <div style={{marginBottom:16}}>
      <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>{label}</label>
      <input type={type} value={(form as any)[k]} onChange={set(k)} placeholder={ph}
        style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
    </div>
  )

  return (
    <div style={{maxWidth:520}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
        <Link href="/bahce" style={{background:'#f0f0f0',border:'none',borderRadius:8,padding:'8px 12px',textDecoration:'none',color:'#333',fontSize:14}}>← Geri</Link>
        <h2 style={{fontSize:24,fontWeight:'bold',color:'#2f3d22',margin:0}}>Yeni Bahce</h2>
      </div>
      <div style={{background:'white',borderRadius:20,border:'1px solid #eee',padding:24}}>
        {hata && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:16,fontSize:14}}>{hata}</div>}
        {input('Bahce Adi *','ad','Kuzey Tarla')}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          <div style={{marginBottom:16}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Urun Tipi</label>
            <select value={form.urun_tipi} onChange={set('urun_tipi')}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
              <option value="">Secin</option>
              {URUNLER.map(u=><option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          {input('Alan (m2)','alan_m2','5000','number')}
        </div>
        {input('Konum','konum','Adana, Seyhan')}
        <div style={{marginBottom:20}}>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Notlar</label>
          <textarea value={form.notlar} onChange={set('notlar')} placeholder="Bu bahce hakkinda notlar..."
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:80,resize:'none'}} />
        </div>
        <div style={{display:'flex',gap:12}}>
          <Link href="/bahce" style={{flex:1,textAlign:'center',padding:'11px',border:'1px solid #ddd',borderRadius:10,textDecoration:'none',color:'#555',fontSize:14}}>Iptal</Link>
          <button onClick={kaydet} disabled={yukleniyor}
            style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>
            {yukleniyor ? 'Kaydediliyor...' : '🌿 Bahce Ekle'}
          </button>
        </div>
      </div>
    </div>
  )
}
`)

// ─── BAHCE DETAY ─────────────────────────────────────────────────────────────
yaz('app/bahce/[id]/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function BahceDetayPage() {
  const { id } = useParams()
  const [bahce, setBahce] = useState<any>(null)
  const [bitkiler, setBitkiler] = useState<any[]>([])
  const [ops, setOps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const [b, bi, op] = await Promise.all([
        supabase.from('bahceler').select('*').eq('id', id).single(),
        supabase.from('bitkiler').select('*').eq('bahce_id', id).order('created_at', { ascending: false }),
        supabase.from('operasyonlar').select('*').eq('bahce_id', id).order('tarih', { ascending: false }).limit(10),
      ])
      setBahce(b.data); setBitkiler(bi.data||[]); setOps(op.data||[])
      setLoading(false)
    })
  }, [id])

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>
  if (!bahce) return <div style={{padding:40,color:'#666'}}>Bahce bulunamadi.</div>

  const DURUM: any = { saglikli:'🟢', hasta:'🔴', hasat_bekleniyor:'🟡', hasad_edildi:'⚪' }
  const OP_IKON: any = { sulama:'💧', ilaclama:'🧪', gübreleme:'🌱', budama:'✂️', hasat:'🌾', diger:'📋' }

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
        <Link href="/bahce" style={{background:'#f0f0f0',padding:'8px 12px',borderRadius:8,textDecoration:'none',color:'#333',fontSize:14}}>← Geri</Link>
        <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>{bahce.ad}</h2>
        {bahce.urun_tipi && <span style={{background:'#e8f5e9',color:'#2e7d32',padding:'4px 12px',borderRadius:20,fontSize:13}}>{bahce.urun_tipi}</span>}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <h3 style={{margin:0,fontSize:16,fontWeight:600}}>Bitkiler ({bitkiler.length})</h3>
            <Link href={'/bitki/yeni?bahce='+id} style={{background:'#547136',color:'white',padding:'6px 14px',borderRadius:8,textDecoration:'none',fontSize:13}}>+ Ekle</Link>
          </div>
          {bitkiler.length === 0 ? <p style={{color:'#888',fontSize:14,textAlign:'center',padding:20}}>Henuz bitki yok.</p> :
            bitkiler.map(b => (
              <div key={b.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
                <div><p style={{margin:0,fontWeight:500,fontSize:14}}>{b.ad}</p><p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{b.tur||''}</p></div>
                <span style={{fontSize:18}}>{DURUM[b.durum]||'🟢'}</span>
              </div>
            ))
          }
        </div>
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <h3 style={{margin:0,fontSize:16,fontWeight:600}}>Operasyonlar</h3>
            <Link href={'/operasyon/yeni?bahce='+id} style={{background:'#547136',color:'white',padding:'6px 14px',borderRadius:8,textDecoration:'none',fontSize:13}}>+ Ekle</Link>
          </div>
          {ops.length === 0 ? <p style={{color:'#888',fontSize:14,textAlign:'center',padding:20}}>Henuz operasyon yok.</p> :
            ops.map(op => (
              <div key={op.id} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
                <span style={{fontSize:20}}>{OP_IKON[op.tip]||'📋'}</span>
                <div style={{flex:1}}>
                  <p style={{margin:0,fontWeight:500,fontSize:14,textTransform:'capitalize'}}>{op.tip}</p>
                  <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{op.tarih}</p>
                </div>
                <span style={{fontSize:16}}>{op.tamamlandi ? '✅' : '⏳'}</span>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}
`)

// ─── BITKI YENI ──────────────────────────────────────────────────────────────
yaz('app/bitki/yeni/page.tsx', `'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export default function YeniBitkiPage() {
  const sp = useSearchParams()
  const [bahceler, setBahceler] = useState<any[]>([])
  const [form, setForm] = useState({ bahce_id: sp.get('bahce')||'', ad:'', tur:'', ekim_tarihi:'', hasat_tarihi:'', durum:'saglikli', notlar:'' })
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  useEffect(() => {
    createClient().from('bahceler').select('id,ad').then(({ data }) => setBahceler(data||[]))
  }, [])

  const kaydet = async () => {
    if (!form.ad.trim() || !form.bahce_id) { setHata('Bitki adi ve bahce secimi zorunlu'); return }
    setYukleniyor(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { window.location.href = '/auth/login'; return }
    const { error } = await supabase.from('bitkiler').insert({
      user_id: user.id, bahce_id: form.bahce_id, ad: form.ad,
      tur: form.tur||null, ekim_tarihi: form.ekim_tarihi||null,
      hasat_tarihi: form.hasat_tarihi||null, durum: form.durum, notlar: form.notlar||null
    })
    if (error) { setHata(error.message); setYukleniyor(false) }
    else window.location.href = '/bitki'
  }

  return (
    <div style={{maxWidth:520}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
        <Link href="/bitki" style={{background:'#f0f0f0',padding:'8px 12px',borderRadius:8,textDecoration:'none',color:'#333',fontSize:14}}>← Geri</Link>
        <h2 style={{fontSize:24,fontWeight:'bold',color:'#2f3d22',margin:0}}>Yeni Bitki</h2>
      </div>
      <div style={{background:'white',borderRadius:20,border:'1px solid #eee',padding:24}}>
        {hata && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:16,fontSize:14}}>{hata}</div>}
        <div style={{marginBottom:16}}>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Bahce *</label>
          <select value={form.bahce_id} onChange={set('bahce_id')}
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
            <option value="">Bahce secin</option>
            {bahceler.map(b=><option key={b.id} value={b.id}>{b.ad}</option>)}
          </select>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          {[{k:'ad',l:'Bitki Adi *',p:'Domates'},{k:'tur',l:'Tur / Cesit',p:'Cherry'}].map(({k,l,p})=>(
            <div key={k} style={{marginBottom:16}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>{l}</label>
              <input value={(form as any)[k]} onChange={set(k)} placeholder={p}
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
          ))}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          {[{k:'ekim_tarihi',l:'Ekim Tarihi'},{k:'hasat_tarihi',l:'Hasat Tarihi'}].map(({k,l})=>(
            <div key={k} style={{marginBottom:16}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>{l}</label>
              <input type="date" value={(form as any)[k]} onChange={set(k)}
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
          ))}
        </div>
        <div style={{marginBottom:20}}>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:8}}>Durum</label>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
            {[{v:'saglikli',l:'🟢 Saglikli'},{v:'hasta',l:'🔴 Hasta'},{v:'hasat_bekleniyor',l:'🟡 Hasat Bekliyor'},{v:'hasad_edildi',l:'⚪ Hasat Edildi'}].map(({v,l})=>(
              <label key={v} style={{display:'flex',alignItems:'center',gap:8,padding:'10px 12px',border:'1px solid',borderColor:form.durum===v?'#547136':'#ddd',borderRadius:10,cursor:'pointer',fontSize:13,background:form.durum===v?'#f1f8e9':'white'}}>
                <input type="radio" name="durum" value={v} checked={form.durum===v} onChange={set('durum')} style={{display:'none'}} />{l}
              </label>
            ))}
          </div>
        </div>
        <div style={{display:'flex',gap:12}}>
          <Link href="/bitki" style={{flex:1,textAlign:'center',padding:'11px',border:'1px solid #ddd',borderRadius:10,textDecoration:'none',color:'#555',fontSize:14}}>Iptal</Link>
          <button onClick={kaydet} disabled={yukleniyor}
            style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>
            {yukleniyor ? 'Kaydediliyor...' : '🌱 Bitki Ekle'}
          </button>
        </div>
      </div>
    </div>
  )
}
`)

// ─── BITKI LIST ───────────────────────────────────────────────────────────────
yaz('app/bitki/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const DURUM: any = {
  saglikli:{l:'Saglikli',c:'#2e7d32',bg:'#e8f5e9'},
  hasta:{l:'Hasta',c:'#c62828',bg:'#ffebee'},
  hasat_bekleniyor:{l:'Hasat Bekliyor',c:'#e65100',bg:'#fff3e0'},
  hasad_edildi:{l:'Hasat Edildi',c:'#666',bg:'#f5f5f5'},
}

export default function BitkilerPage() {
  const [bitkiler, setBitkiler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      supabase.from('bitkiler').select('*,bahceler(ad)').eq('user_id', data.user.id)
        .order('created_at',{ascending:false})
        .then(({ data: d }) => { setBitkiler(d||[]); setLoading(false) })
    })
  }, [])

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  const ozet = { saglikli: bitkiler.filter(b=>b.durum==='saglikli').length, hasta: bitkiler.filter(b=>b.durum==='hasta').length, hasat: bitkiler.filter(b=>b.durum==='hasat_bekleniyor').length }

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Bitkiler</h2>
        <Link href="/bitki/yeni" style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,textDecoration:'none',fontWeight:500}}>+ Yeni Bitki</Link>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12,marginBottom:20}}>
        {[{l:'Saglikli',v:ozet.saglikli,c:'#2e7d32',bg:'#e8f5e9'},{l:'Hasta',v:ozet.hasta,c:'#c62828',bg:'#ffebee'},{l:'Hasat Bekliyor',v:ozet.hasat,c:'#e65100',bg:'#fff3e0'}].map(s=>(
          <div key={s.l} style={{background:s.bg,borderRadius:14,padding:16}}>
            <p style={{fontSize:24,fontWeight:'bold',color:s.c,margin:0}}>{s.v}</p>
            <p style={{fontSize:13,color:'#666',margin:'4px 0 0'}}>{s.l}</p>
          </div>
        ))}
      </div>
      {bitkiler.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:20,border:'1px solid #eee'}}>
          <p style={{fontSize:48,margin:'0 0 16px'}}>🌱</p>
          <p style={{color:'#666'}}>Henuz bitki yok.</p>
        </div>
      ) : (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',overflow:'hidden'}}>
          <table style={{width:'100%',borderCollapse:'collapse'}}>
            <thead><tr style={{background:'#f9f9f9'}}>
              {['Bitki','Tur','Bahce','Ekim','Durum'].map(h=>(
                <th key={h} style={{textAlign:'left',padding:'12px 16px',fontSize:12,color:'#666',fontWeight:600,textTransform:'uppercase'}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {bitkiler.map(b => {
                const d = DURUM[b.durum]||DURUM.saglikli
                return (
                  <tr key={b.id} style={{borderTop:'1px solid #f0f0f0'}}>
                    <td style={{padding:'12px 16px',fontWeight:500}}>{b.ad}</td>
                    <td style={{padding:'12px 16px',color:'#666'}}>{b.tur||'—'}</td>
                    <td style={{padding:'12px 16px',color:'#666'}}>{b.bahceler?.ad||'—'}</td>
                    <td style={{padding:'12px 16px',color:'#666',fontSize:13}}>{b.ekim_tarihi||'—'}</td>
                    <td style={{padding:'12px 16px'}}><span style={{background:d.bg,color:d.c,padding:'2px 10px',borderRadius:20,fontSize:12,fontWeight:500}}>{d.l}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
`)

// ─── OPERASYON LIST ───────────────────────────────────────────────────────────
yaz('app/operasyon/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const TIP: any = {sulama:'💧',ilaclama:'🧪',gübreleme:'🌱',budama:'✂️',hasat:'🌾',diger:'📋'}

export default function OperasyonlarPage() {
  const [ops, setOps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      supabase.from('operasyonlar').select('*,bahceler(ad)').eq('user_id', data.user.id)
        .order('tarih',{ascending:false})
        .then(({ data: d }) => { setOps(d||[]); setLoading(false) })
    })
  }, [])

  const tamamla = async (id:string) => {
    await createClient().from('operasyonlar').update({tamamlandi:true}).eq('id',id)
    setOps(prev => prev.map(o => o.id===id ? {...o,tamamlandi:true} : o))
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>
  const bekleyen = ops.filter(o=>!o.tamamlandi)
  const tamamlanan = ops.filter(o=>o.tamamlandi)

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Operasyonlar</h2>
        <Link href="/operasyon/yeni" style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,textDecoration:'none',fontWeight:500}}>+ Yeni</Link>
      </div>
      {ops.length === 0 && <div style={{textAlign:'center',padding:60,background:'white',borderRadius:20,border:'1px solid #eee'}}><p style={{color:'#666'}}>Henuz operasyon yok.</p></div>}
      {bekleyen.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h3 style={{margin:'0 0 16px',color:'#333',fontSize:16}}>⏳ Bekleyen ({bekleyen.length})</h3>
          {bekleyen.map(op => (
            <div key={op.id} style={{display:'flex',alignItems:'center',gap:12,padding:'12px',borderRadius:10,background:'#fafafa',marginBottom:8}}>
              <span style={{fontSize:22}}>{TIP[op.tip]||'📋'}</span>
              <div style={{flex:1}}>
                <p style={{margin:0,fontWeight:500,textTransform:'capitalize'}}>{op.tip}</p>
                <p style={{margin:'2px 0 0',fontSize:13,color:'#888'}}>{op.bahceler?.ad} · {op.tarih}{op.maliyet?' · ₺'+op.maliyet:''}</p>
              </div>
              <button onClick={()=>tamamla(op.id)} style={{background:'#e8f5e9',color:'#2e7d32',border:'none',padding:'8px 16px',borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:500}}>✓ Tamamla</button>
            </div>
          ))}
        </div>
      )}
      {tamamlanan.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <h3 style={{margin:'0 0 16px',color:'#666',fontSize:16}}>✅ Tamamlanan ({tamamlanan.length})</h3>
          {tamamlanan.map(op => (
            <div key={op.id} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid #f5f5f5',opacity:0.6}}>
              <span style={{fontSize:20}}>{TIP[op.tip]||'📋'}</span>
              <div style={{flex:1}}>
                <p style={{margin:0,fontSize:14,textTransform:'capitalize'}}>{op.tip}</p>
                <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{op.bahceler?.ad} · {op.tarih}</p>
              </div>
              <span>✅</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
`)

// ─── OPERASYON YENI ───────────────────────────────────────────────────────────
yaz('app/operasyon/yeni/page.tsx', `'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

const TIPLER = [{v:'sulama',l:'💧 Sulama'},{v:'ilaclama',l:'🧪 Ilaclama'},{v:'gübreleme',l:'🌱 Gubreleme'},{v:'budama',l:'✂️ Budama'},{v:'hasat',l:'🌾 Hasat'},{v:'diger',l:'📋 Diger'}]

export default function YeniOperasyonPage() {
  const sp = useSearchParams()
  const [bahceler, setBahceler] = useState<any[]>([])
  const [form, setForm] = useState({ bahce_id:sp.get('bahce')||'', tip:'sulama', tarih:new Date().toISOString().split('T')[0], maliyet:'', notlar:'', tamamlandi:false })
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  useEffect(() => {
    createClient().from('bahceler').select('id,ad').then(({ data }) => setBahceler(data||[]))
  }, [])

  const kaydet = async () => {
    if (!form.bahce_id) { setHata('Bahce secimi zorunlu'); return }
    setYukleniyor(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { window.location.href = '/auth/login'; return }
    const { error } = await supabase.from('operasyonlar').insert({
      user_id: user.id, bahce_id: form.bahce_id, tip: form.tip,
      tarih: form.tarih, maliyet: form.maliyet ? parseFloat(form.maliyet) : null,
      notlar: form.notlar||null, tamamlandi: form.tamamlandi
    })
    if (error) { setHata(error.message); setYukleniyor(false) }
    else window.location.href = '/operasyon'
  }

  return (
    <div style={{maxWidth:520}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
        <Link href="/operasyon" style={{background:'#f0f0f0',padding:'8px 12px',borderRadius:8,textDecoration:'none',color:'#333',fontSize:14}}>← Geri</Link>
        <h2 style={{fontSize:24,fontWeight:'bold',color:'#2f3d22',margin:0}}>Yeni Operasyon</h2>
      </div>
      <div style={{background:'white',borderRadius:20,border:'1px solid #eee',padding:24}}>
        {hata && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:16,fontSize:14}}>{hata}</div>}
        <div style={{marginBottom:16}}>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Bahce *</label>
          <select value={form.bahce_id} onChange={set('bahce_id')}
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
            <option value="">Bahce secin</option>
            {bahceler.map(b=><option key={b.id} value={b.id}>{b.ad}</option>)}
          </select>
        </div>
        <div style={{marginBottom:16}}>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:8}}>Operasyon Tipi</label>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8}}>
            {TIPLER.map(({v,l})=>(
              <label key={v} style={{display:'flex',alignItems:'center',justifyContent:'center',padding:'10px 8px',border:'1px solid',borderColor:form.tip===v?'#547136':'#ddd',borderRadius:10,cursor:'pointer',fontSize:13,background:form.tip===v?'#f1f8e9':'white',textAlign:'center'}}>
                <input type="radio" name="tip" value={v} checked={form.tip===v} onChange={set('tip')} style={{display:'none'}} />{l}
              </label>
            ))}
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16}}>
          <div>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Tarih</label>
            <input type="date" value={form.tarih} onChange={set('tarih')}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
          <div>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Maliyet (₺)</label>
            <input type="number" value={form.maliyet} onChange={set('maliyet')} placeholder="0.00"
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
        </div>
        <div style={{marginBottom:16}}>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Notlar</label>
          <textarea value={form.notlar} onChange={set('notlar')} placeholder="Ekstra notlar..."
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:70,resize:'none'}} />
        </div>
        <label style={{display:'flex',alignItems:'center',gap:8,fontSize:14,color:'#555',marginBottom:20,cursor:'pointer'}}>
          <input type="checkbox" checked={form.tamamlandi} onChange={e=>setForm(f=>({...f,tamamlandi:e.target.checked}))} />
          Tamamlandi olarak isaretle
        </label>
        <div style={{display:'flex',gap:12}}>
          <Link href="/operasyon" style={{flex:1,textAlign:'center',padding:'11px',border:'1px solid #ddd',borderRadius:10,textDecoration:'none',color:'#555',fontSize:14}}>Iptal</Link>
          <button onClick={kaydet} disabled={yukleniyor}
            style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>
            {yukleniyor ? 'Kaydediliyor...' : '📋 Ekle'}
          </button>
        </div>
      </div>
    </div>
  )
}
`)

// ─── FINANS ───────────────────────────────────────────────────────────────────
yaz('app/finans/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const H_KAT = ['tohum','gübre','ilaç','ekipman','işçilik','diger']

export default function FinansPage() {
  const [harcamalar, setHarcamalar] = useState<any[]>([])
  const [gelirler, setGelirler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [tip, setTip] = useState<'harcama'|'gelir'>('harcama')
  const [form, setForm] = useState({ kategori:'tohum', miktar:'', urun:'', gelir:'', miktar_kg:'', tarih:new Date().toISOString().split('T')[0], aciklama:'' })
  const [userId, setUserId] = useState('')
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  const yukle = async (uid:string) => {
    const s = createClient()
    const [h,g] = await Promise.all([
      s.from('harcamalar').select('*').eq('user_id',uid).order('tarih',{ascending:false}),
      s.from('gelirler').select('*').eq('user_id',uid).order('tarih',{ascending:false}),
    ])
    setHarcamalar(h.data||[]); setGelirler(g.data||[])
  }

  useEffect(() => {
    createClient().auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      await yukle(data.user.id)
      setLoading(false)
    })
  }, [])

  const kaydet = async () => {
    const s = createClient()
    if (tip === 'harcama') {
      await s.from('harcamalar').insert({ user_id:userId, kategori:form.kategori, miktar:parseFloat(form.miktar), tarih:form.tarih, aciklama:form.aciklama||null, para_birimi:'TRY' })
    } else {
      await s.from('gelirler').insert({ user_id:userId, urun:form.urun, gelir:parseFloat(form.gelir), miktar_kg:form.miktar_kg?parseFloat(form.miktar_kg):null, tarih:form.tarih, aciklama:form.aciklama||null, para_birimi:'TRY' })
    }
    setModal(false)
    await yukle(userId)
  }

  const toplamH = harcamalar.reduce((s,h)=>s+h.miktar,0)
  const toplamG = gelirler.reduce((s,g)=>s+g.gelir,0)
  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Finanslar</h2>
        <button onClick={()=>setModal(true)} style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,border:'none',cursor:'pointer',fontWeight:500,fontSize:14}}>+ Kayit Ekle</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:16,marginBottom:24}}>
        {[{l:'Toplam Harcama',v:toplamH,c:'#c62828',s:'-'},{l:'Toplam Gelir',v:toplamG,c:'#2e7d32',s:'+'},{l:'Kar / Zarar',v:toplamG-toplamH,c:toplamG-toplamH>=0?'#2e7d32':'#c62828',s:''}].map(k=>(
          <div key={k.l} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <p style={{color:'#666',fontSize:13,margin:'0 0 4px'}}>{k.l}</p>
            <p style={{fontSize:24,fontWeight:'bold',color:k.c,margin:0}}>{k.s}₺{Math.abs(k.v).toLocaleString('tr-TR')}</p>
          </div>
        ))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <h3 style={{margin:'0 0 16px',fontSize:16}}>Son Harcamalar</h3>
          {harcamalar.slice(0,10).map(h=>(
            <div key={h.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f5f5f5'}}>
              <div><p style={{margin:0,fontWeight:500,fontSize:14}}>{h.aciklama||h.kategori}</p><p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{h.tarih}</p></div>
              <p style={{color:'#c62828',fontWeight:'bold',margin:0}}>-₺{h.miktar}</p>
            </div>
          ))}
          {harcamalar.length===0 && <p style={{color:'#888',fontSize:14,textAlign:'center',padding:20}}>Kayit yok.</p>}
        </div>
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <h3 style={{margin:'0 0 16px',fontSize:16}}>Son Gelirler</h3>
          {gelirler.slice(0,10).map(g=>(
            <div key={g.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f5f5f5'}}>
              <div><p style={{margin:0,fontWeight:500,fontSize:14}}>{g.urun}</p><p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{g.tarih}</p></div>
              <p style={{color:'#2e7d32',fontWeight:'bold',margin:0}}>+₺{g.gelir}</p>
            </div>
          ))}
          {gelirler.length===0 && <p style={{color:'#888',fontSize:14,textAlign:'center',padding:20}}>Kayit yok.</p>}
        </div>
      </div>

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.4)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:420}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Yeni Kayit</h3>
              <button onClick={()=>setModal(false)} style={{background:'none',border:'none',fontSize:20,cursor:'pointer',color:'#666'}}>✕</button>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:16}}>
              {(['harcama','gelir'] as const).map(t=>(
                <button key={t} onClick={()=>setTip(t)} style={{padding:'10px',borderRadius:10,border:'1px solid',borderColor:tip===t?'#547136':'#ddd',background:tip===t?'#f1f8e9':'white',cursor:'pointer',fontWeight:tip===t?600:400,fontSize:14}}>
                  {t==='harcama'?'💸 Harcama':'💰 Gelir'}
                </button>
              ))}
            </div>
            {tip==='harcama' ? (
              <div>
                <div style={{marginBottom:12}}>
                  <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Kategori</label>
                  <select value={form.kategori} onChange={set('kategori')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                    {H_KAT.map(k=><option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
                <div style={{marginBottom:12}}>
                  <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Miktar (₺)</label>
                  <input type="number" value={form.miktar} onChange={set('miktar')} placeholder="0.00" style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                </div>
              </div>
            ) : (
              <div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
                  <div>
                    <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Urun *</label>
                    <input value={form.urun} onChange={set('urun')} placeholder="Domates" style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                  </div>
                  <div>
                    <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Miktar (kg)</label>
                    <input type="number" value={form.miktar_kg} onChange={set('miktar_kg')} placeholder="100" style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                  </div>
                </div>
                <div style={{marginBottom:12}}>
                  <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Gelir (₺) *</label>
                  <input type="number" value={form.gelir} onChange={set('gelir')} placeholder="0.00" style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                </div>
              </div>
            )}
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Tarih</label>
              <input type="date" value={form.tarih} onChange={set('tarih')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Aciklama</label>
              <input value={form.aciklama} onChange={set('aciklama')} placeholder="Isteğe bagli..." style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
            <div style={{display:'flex',gap:12}}>
              <button onClick={()=>setModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>Iptal</button>
              <button onClick={kaydet} style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
`)

// ─── AI DANISМАН ──────────────────────────────────────────────────────────────
yaz('app/ai-danisman/page.tsx', `'use client'
import { useState, useRef, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

type Msg = { role:'user'|'assistant', content:string }
const HIZLI = ['Domateslerim neden sariyor?','Bu ay hangi gubre kullanmaliyim?','Sulama sikligini nasil ayarlamali?','Haserelere karsi dogal yontemler?']

export default function AiDanismanPage() {
  const [mesajlar, setMesajlar] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const altRef = useRef<HTMLDivElement>(null)

  useEffect(() => { altRef.current?.scrollIntoView({behavior:'smooth'}) }, [mesajlar])

  const gonder = async (soru?: string) => {
    const metin = soru || input.trim()
    if (!metin || yukleniyor) return
    const yeni: Msg[] = [...mesajlar, {role:'user',content:metin}]
    setMesajlar(yeni); setInput(''); setYukleniyor(true)
    try {
      const res = await fetch('/api/ai', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({mesaj:metin,gecmis:mesajlar}) })
      const json = await res.json()
      setMesajlar([...yeni, {role:'assistant',content:json.cevap||'Hata olustu.'}])
    } catch { setMesajlar([...yeni, {role:'assistant',content:'Baglanti hatasi.'}]) }
    setYukleniyor(false)
  }

  return (
    <div style={{display:'flex',flexDirection:'column',height:'calc(100vh - 80px)'}}>
      <h2 style={{fontSize:24,fontWeight:'bold',color:'#2f3d22',margin:'0 0 16px'}}>AI Danisман</h2>
      <div style={{flex:1,overflowY:'auto',marginBottom:16}}>
        {mesajlar.length === 0 && (
          <div style={{textAlign:'center',padding:40}}>
            <p style={{fontSize:40,margin:'0 0 8px'}}>✨</p>
            <p style={{color:'#666',marginBottom:20}}>Tarim sorularinizi sorun</p>
            <div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center'}}>
              {HIZLI.map(s=>(
                <button key={s} onClick={()=>gonder(s)} style={{background:'white',border:'1px solid #ddd',padding:'8px 14px',borderRadius:20,cursor:'pointer',fontSize:13,color:'#547136'}}>{s}</button>
              ))}
            </div>
          </div>
        )}
        {mesajlar.map((m,i)=>(
          <div key={i} style={{display:'flex',justifyContent:m.role==='user'?'flex-end':'flex-start',marginBottom:12}}>
            <div style={{maxWidth:'75%',padding:'12px 16px',borderRadius:16,background:m.role==='user'?'#547136':'white',color:m.role==='user'?'white':'#333',border:m.role==='assistant'?'1px solid #eee':'none',fontSize:14,lineHeight:1.5}}>
              {m.content}
            </div>
          </div>
        ))}
        {yukleniyor && <div style={{display:'flex',gap:8,padding:'12px 16px',background:'white',borderRadius:16,border:'1px solid #eee',width:'fit-content',marginBottom:12}}>
          <span style={{animation:'pulse 1s infinite',color:'#547136'}}>●</span>
          <span style={{animation:'pulse 1s infinite 0.2s',color:'#547136'}}>●</span>
          <span style={{animation:'pulse 1s infinite 0.4s',color:'#547136'}}>●</span>
        </div>}
        <div ref={altRef} />
      </div>
      <div style={{display:'flex',gap:10}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&gonder()}
          placeholder="Sorunuzu yazin..." disabled={yukleniyor}
          style={{flex:1,border:'1px solid #ddd',borderRadius:12,padding:'12px 16px',fontSize:14,outline:'none'}} />
        <button onClick={()=>gonder()} disabled={!input.trim()||yukleniyor}
          style={{background:'#547136',color:'white',border:'none',borderRadius:12,padding:'12px 20px',cursor:'pointer',fontSize:16}}>→</button>
      </div>
    </div>
  )
}
`)

// ─── AI DANISMAN LAYOUT ───────────────────────────────────────────────────────
yaz('app/ai-danisman/layout.tsx', sharedLayout)

// ─── PROFIL ───────────────────────────────────────────────────────────────────
yaz('app/profil/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ProfilPage() {
  const [profil, setProfil] = useState<any>(null)
  const [form, setForm] = useState({ ad_soyad:'', telefon:'', sehir:'' })
  const [mesaj, setMesaj] = useState('')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
      if (p) { setProfil(p); setForm({ ad_soyad:p.ad_soyad||'', telefon:p.telefon||'', sehir:p.sehir||'' }) }
    })
  }, [])

  const kaydet = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('profiles').update(form).eq('id', user.id)
    setMesaj('Profil guncellendi!')
    setTimeout(() => setMesaj(''), 3000)
  }

  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  if (!profil) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div style={{maxWidth:520}}>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:24}}>Profilim</h2>
      <div style={{background:profil.is_pro?'#2f3d22':'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:20,display:'flex',alignItems:'center',gap:16}}>
        <span style={{fontSize:36}}>{profil.is_pro?'⭐':'🌱'}</span>
        <div>
          <p style={{fontWeight:'bold',margin:0,color:profil.is_pro?'white':'#333'}}>{profil.is_pro?'Pro Uye':'Ucretsiz Plan'}</p>
          <p style={{fontSize:13,margin:'4px 0 0',color:profil.is_pro?'#8aab6e':'#888'}}>{profil.email}</p>
        </div>
      </div>
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
        <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Kisisel Bilgiler</h3>
        {mesaj && <div style={{background:'#e8f5e9',color:'#2e7d32',padding:'10px 14px',borderRadius:10,marginBottom:16,fontSize:14}}>{mesaj}</div>}
        {[{k:'ad_soyad',l:'Ad Soyad',p:'Ahmet Yilmaz'},{k:'telefon',l:'Telefon',p:'+90 555 000 00 00'},{k:'sehir',l:'Sehir',p:'Adana'}].map(({k,l,p})=>(
          <div key={k} style={{marginBottom:14}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>{l}</label>
            <input value={(form as any)[k]} onChange={set(k)} placeholder={p}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
        ))}
        <button onClick={kaydet} style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px 24px',fontSize:14,fontWeight:600,cursor:'pointer',marginTop:4}}>Kaydet</button>
      </div>
    </div>
  )
}
`)

console.log('\n✅ TUM DOSYALAR YAZILDI! Simdi:\n1. rmdir /s /q .next\n2. npm run dev')
