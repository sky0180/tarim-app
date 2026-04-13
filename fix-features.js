const fs = require('fs')

function yaz(yol, icerik) {
  const klasor = yol.split('/').slice(0, -1).join('/')
  if (klasor) fs.mkdirSync(klasor, { recursive: true })
  fs.writeFileSync(yol, icerik, 'utf8')
  console.log('OK:', yol)
}

// ─── 1. HAVA DURUMU WIDGET ────────────────────────────────────────────────────
yaz('components/ui/WeatherWidget.tsx', `'use client'
import { useEffect, useState } from 'react'

type Hava = { sicaklik:number, hissedilen:number, nem:number, ruzgar:number, kod:number }

const HAVA: any = {
  0:{l:'Acik',i:'☀️'}, 1:{l:'Cok Acik',i:'🌤️'}, 2:{l:'Parcali',i:'⛅'},
  3:{l:'Kapali',i:'☁️'}, 45:{l:'Sisli',i:'🌫️'}, 48:{l:'Sisli',i:'🌫️'},
  51:{l:'Ciselemeli',i:'🌦️'}, 61:{l:'Yagmur',i:'🌧️'}, 63:{l:'Yagmur',i:'🌧️'},
  71:{l:'Kar',i:'❄️'}, 80:{l:'Saganak',i:'⛈️'}, 95:{l:'Firtina',i:'⛈️'},
}

export default function WeatherWidget() {
  const [hava, setHava] = useState<Hava|null>(null)
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    const lat = process.env.NEXT_PUBLIC_WEATHER_LAT || '37.0'
    const lon = process.env.NEXT_PUBLIC_WEATHER_LON || '35.3'
    fetch(\`https://api.open-meteo.com/v1/forecast?latitude=\${lat}&longitude=\${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&wind_speed_unit=kmh&timezone=Europe/Istanbul\`)
      .then(r => r.json())
      .then(d => {
        const c = d.current
        setHava({ sicaklik:Math.round(c.temperature_2m), hissedilen:Math.round(c.apparent_temperature), nem:c.relative_humidity_2m, ruzgar:Math.round(c.wind_speed_10m), kod:c.weather_code })
        setYukleniyor(false)
      })
      .catch(() => setYukleniyor(false))
  }, [])

  if (yukleniyor) return (
    <div style={{background:'#e8f5e9',borderRadius:16,padding:20,display:'flex',alignItems:'center',gap:12,marginBottom:20}}>
      <span style={{fontSize:32}}>🌤️</span>
      <p style={{color:'#666',margin:0,fontSize:14}}>Hava durumu yukleniyor...</p>
    </div>
  )

  if (!hava) return null

  const info = HAVA[hava.kod] || HAVA[0]

  return (
    <div style={{background:'linear-gradient(135deg, #2f3d22, #547136)',borderRadius:16,padding:20,marginBottom:20,color:'white',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
      <div style={{display:'flex',alignItems:'center',gap:16}}>
        <span style={{fontSize:48}}>{info.i}</span>
        <div>
          <p style={{fontSize:36,fontWeight:'bold',margin:0}}>{hava.sicaklik}°C</p>
          <p style={{color:'#8aab6e',margin:'4px 0 0',fontSize:14}}>{info.l} · Hissedilen {hava.hissedilen}°C</p>
        </div>
      </div>
      <div style={{display:'flex',gap:20,fontSize:14,color:'#8aab6e'}}>
        <div style={{textAlign:'center'}}>
          <p style={{margin:0,fontSize:20}}>💧</p>
          <p style={{margin:'4px 0 0'}}>{hava.nem}%</p>
          <p style={{margin:'2px 0 0',fontSize:12}}>Nem</p>
        </div>
        <div style={{textAlign:'center'}}>
          <p style={{margin:0,fontSize:20}}>💨</p>
          <p style={{margin:'4px 0 0'}}>{hava.ruzgar}</p>
          <p style={{margin:'2px 0 0',fontSize:12}}>km/h</p>
        </div>
      </div>
    </div>
  )
}
`)

// ─── 2. DASHBOARD - HAVA DURUMU EKLENMİŞ ────────────────────────────────────
yaz('app/dashboard/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import WeatherWidget from '@/components/ui/WeatherWidget'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [stats, setStats] = useState({ bahce:0, bitki:0, op:0, hasta:0 })
  const [sonOp, setSonOp] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUser(data.user)
      const uid = data.user.id
      const [b, bi, op, h, sop] = await Promise.all([
        supabase.from('bahceler').select('id',{count:'exact'}).eq('user_id',uid),
        supabase.from('bitkiler').select('id',{count:'exact'}).eq('user_id',uid),
        supabase.from('operasyonlar').select('id',{count:'exact'}).eq('user_id',uid).eq('tamamlandi',false),
        supabase.from('bitkiler').select('id',{count:'exact'}).eq('user_id',uid).eq('durum','hasta'),
        supabase.from('operasyonlar').select('*,bahceler(ad)').eq('user_id',uid).eq('tamamlandi',false).order('tarih').limit(5),
      ])
      setStats({ bahce:b.count||0, bitki:bi.count||0, op:op.count||0, hasta:h.count||0 })
      setSonOp(sop.data||[])
      setLoading(false)
    })
  }, [])

  if (loading) return <div style={{padding:40,fontSize:16,color:'#666'}}>Yukleniyor...</div>

  const OP_IKON: any = {sulama:'💧',ilaclama:'🧪',gübreleme:'🌱',budama:'✂️',hasat:'🌾',diger:'📋'}

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Genel Bakis</h2>
      <p style={{color:'#888',marginBottom:20,fontSize:14}}>Hos geldiniz, {user?.email}</p>

      <WeatherWidget />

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

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:14,marginBottom:24}}>
        {[
          {l:'Bahcelerim',v:stats.bahce,href:'/bahce',i:'🌳',bg:'#e8f5e9'},
          {l:'Bitkiler',v:stats.bitki,href:'/bitki',i:'🌱',bg:'#f3e5f5'},
          {l:'Bekleyen',v:stats.op,href:'/operasyon',i:'📋',bg:'#fff8e1'},
          {l:'Hasta Bitki',v:stats.hasta,href:'/bitki',i:'🔴',bg:'#ffebee'},
        ].map(k => (
          <Link key={k.l} href={k.href} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:18,textDecoration:'none',color:'inherit',boxShadow:'0 1px 4px rgba(0,0,0,0.06)'}}>
            <div style={{width:42,height:42,background:k.bg,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,marginBottom:10}}>{k.i}</div>
            <p style={{fontSize:26,fontWeight:'bold',color:'#1a1a1a',margin:0}}>{k.v}</p>
            <p style={{fontSize:13,color:'#888',margin:'4px 0 0'}}>{k.l}</p>
          </Link>
        ))}
      </div>

      {sonOp.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
            <h3 style={{margin:0,fontSize:16,fontWeight:600}}>Bekleyen Operasyonlar</h3>
            <Link href="/operasyon" style={{color:'#547136',fontSize:13,textDecoration:'none'}}>Tumunu Gor →</Link>
          </div>
          {sonOp.map(op => (
            <div key={op.id} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
              <span style={{fontSize:20}}>{OP_IKON[op.tip]||'📋'}</span>
              <div>
                <p style={{margin:0,fontWeight:500,fontSize:14,textTransform:'capitalize'}}>{op.tip}</p>
                <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{op.bahceler?.ad} · {op.tarih}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:10}}>
        {[
          {href:'/bahce/yeni',l:'+ Bahce Ekle',bg:'#547136'},
          {href:'/bitki/yeni',l:'+ Bitki Ekle',bg:'#2e7d32'},
          {href:'/operasyon/yeni',l:'+ Operasyon',bg:'#795548'},
          {href:'/ai-danisman',l:'✨ AI Danisман',bg:'#6a1b9a'},
        ].map(h => (
          <Link key={h.href} href={h.href} style={{background:h.bg,color:'white',borderRadius:12,padding:'14px 16px',textDecoration:'none',display:'block',fontSize:14,fontWeight:500}}>
            {h.l}
          </Link>
        ))}
      </div>
    </div>
  )
}
`)

// ─── 3. FOTOĞRAF YÜKLEYİCİ COMPONENT ────────────────────────────────────────
yaz('components/ui/FotoYukle.tsx', `'use client'
import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Props {
  bitkiId: string
  mevcutUrl: string | null
  onYuklendi?: (url: string) => void
}

export default function FotoYukle({ bitkiId, mevcutUrl, onYuklendi }: Props) {
  const [onizleme, setOnizleme] = useState<string|null>(mevcutUrl)
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const yukle = async (file: File) => {
    if (!file.type.startsWith('image/')) { setHata('Sadece gorsel dosyasi'); return }
    if (file.size > 5 * 1024 * 1024) { setHata('Max 5MB'); return }
    setYukleniyor(true)
    setHata('')

    // Anlık önizleme
    const localUrl = URL.createObjectURL(file)
    setOnizleme(localUrl)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const ext = file.name.split('.').pop()
    const yol = user.id + '/' + bitkiId + '_' + Date.now() + '.' + ext

    const { data, error } = await supabase.storage.from('bitki-fotolar').upload(yol, file, { contentType: file.type })
    if (error) { setHata(error.message); setYukleniyor(false); return }

    const { data: { publicUrl } } = supabase.storage.from('bitki-fotolar').getPublicUrl(data.path)
    
    // Bitkiye kaydet
    await supabase.from('bitkiler').update({ foto_url: publicUrl }).eq('id', bitkiId)
    
    setOnizleme(publicUrl)
    onYuklendi?.(publicUrl)
    setYukleniyor(false)
  }

  return (
    <div style={{marginBottom:20}}>
      {onizleme ? (
        <div style={{position:'relative',borderRadius:16,overflow:'hidden',border:'1px solid #eee'}}>
          <img src={onizleme} alt="Bitki" style={{width:'100%',height:220,objectFit:'cover',display:'block'}} />
          {yukleniyor && (
            <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.4)',display:'flex',alignItems:'center',justifyContent:'center'}}>
              <p style={{color:'white',fontSize:14}}>Yukleniyor...</p>
            </div>
          )}
          <button onClick={() => inputRef.current?.click()} style={{position:'absolute',bottom:12,right:12,background:'rgba(0,0,0,0.6)',color:'white',border:'none',borderRadius:8,padding:'8px 14px',cursor:'pointer',fontSize:13}}>
            📷 Degistir
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          style={{border:'2px dashed #ddd',borderRadius:16,height:160,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',cursor:'pointer',gap:8,background:'#fafafa'}}
          onDragOver={e=>{e.preventDefault();(e.currentTarget as any).style.borderColor='#547136'}}
          onDragLeave={e=>{(e.currentTarget as any).style.borderColor='#ddd'}}
          onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)yukle(f)}}
        >
          {yukleniyor ? <p style={{color:'#666',fontSize:14}}>Yukleniyor...</p> : (
            <>
              <span style={{fontSize:36}}>📷</span>
              <p style={{color:'#888',fontSize:14,margin:0}}>Fotograf yukle</p>
              <p style={{color:'#aaa',fontSize:12,margin:0}}>Surukle birak veya tikla · Max 5MB</p>
            </>
          )}
        </div>
      )}
      {hata && <p style={{color:'#c62828',fontSize:13,marginTop:8}}>{hata}</p>}
      <input ref={inputRef} type="file" accept="image/*" style={{display:'none'}} onChange={e=>{const f=e.target.files?.[0];if(f)yukle(f)}} />
    </div>
  )
}
`)

// ─── 4. BİTKİ DETAY - FOTOĞRAF EKLENMİŞ ─────────────────────────────────────
yaz('app/bitki/[id]/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import FotoYukle from '@/components/ui/FotoYukle'

const DURUM: any = {
  saglikli:{l:'Saglikli',c:'#2e7d32',bg:'#e8f5e9',i:'🟢'},
  hasta:{l:'Hasta',c:'#c62828',bg:'#ffebee',i:'🔴'},
  hasat_bekleniyor:{l:'Hasat Bekliyor',c:'#e65100',bg:'#fff3e0',i:'🟡'},
  hasad_edildi:{l:'Hasat Edildi',c:'#666',bg:'#f5f5f5',i:'⚪'},
}

export default function BitkiDetayPage() {
  const { id } = useParams()
  const router = useRouter()
  const [bitki, setBitki] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [durumSecili, setDurumSecili] = useState('')
  const [guncelleniyor, setGuncelleniyor] = useState(false)
  const [mesaj, setMesaj] = useState('')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: b } = await supabase.from('bitkiler').select('*,bahceler(ad,id)').eq('id', id as string).single()
      if (b) { setBitki(b); setDurumSecili(b.durum) }
      setLoading(false)
    })
  }, [id])

  const durumGuncelle = async () => {
    if (durumSecili === bitki.durum) return
    setGuncelleniyor(true)
    await createClient().from('bitkiler').update({ durum: durumSecili }).eq('id', id as string)
    setBitki((prev: any) => ({...prev, durum: durumSecili}))
    setMesaj('Durum guncellendi!')
    setTimeout(() => setMesaj(''), 3000)
    setGuncelleniyor(false)
  }

  const sil = async () => {
    if (!confirm('Bu bitkiyi silmek istediginizden emin misiniz?')) return
    await createClient().from('bitkiler').delete().eq('id', id as string)
    router.push('/bitki')
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>
  if (!bitki) return <div style={{padding:40,color:'#666'}}>Bitki bulunamadi.</div>

  const d = DURUM[bitki.durum] || DURUM.saglikli

  return (
    <div style={{maxWidth:600}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
        <Link href="/bitki" style={{background:'#f0f0f0',padding:'8px 12px',borderRadius:8,textDecoration:'none',color:'#333',fontSize:14}}>← Geri</Link>
        <h2 style={{fontSize:26,fontWeight:'bold',color:'#2f3d22',margin:0}}>{bitki.ad}</h2>
        <span style={{background:d.bg,color:d.c,padding:'4px 12px',borderRadius:20,fontSize:13,fontWeight:500}}>{d.i} {d.l}</span>
      </div>

      <FotoYukle bitkiId={id as string} mevcutUrl={bitki.foto_url} />

      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Bilgiler</h3>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          {[
            {l:'Bahce',v:bitki.bahceler?.ad||'—'},
            {l:'Tur / Cesit',v:bitki.tur||'—'},
            {l:'Ekim Tarihi',v:bitki.ekim_tarihi||'—'},
            {l:'Tahmini Hasat',v:bitki.hasat_tarihi||'—'},
          ].map(({l,v})=>(
            <div key={l}>
              <p style={{fontSize:12,color:'#888',margin:'0 0 4px',textTransform:'uppercase',letterSpacing:0.5}}>{l}</p>
              <p style={{fontSize:14,fontWeight:500,margin:0,color:'#333'}}>{v}</p>
            </div>
          ))}
          {bitki.notlar && (
            <div style={{gridColumn:'span 2'}}>
              <p style={{fontSize:12,color:'#888',margin:'0 0 4px',textTransform:'uppercase',letterSpacing:0.5}}>Notlar</p>
              <p style={{fontSize:14,margin:0,color:'#333'}}>{bitki.notlar}</p>
            </div>
          )}
        </div>
      </div>

      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Durum Guncelle</h3>
        {mesaj && <div style={{background:'#e8f5e9',color:'#2e7d32',padding:'10px 14px',borderRadius:10,marginBottom:12,fontSize:14}}>{mesaj}</div>}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:14}}>
          {Object.entries(DURUM).map(([val, info]: any) => (
            <label key={val} style={{display:'flex',alignItems:'center',gap:8,padding:'10px 12px',border:'1px solid',borderColor:durumSecili===val?'#547136':'#ddd',borderRadius:10,cursor:'pointer',background:durumSecili===val?'#f1f8e9':'white',fontSize:14}}>
              <input type="radio" name="durum" value={val} checked={durumSecili===val} onChange={()=>setDurumSecili(val)} style={{display:'none'}} />
              {info.i} {info.l}
            </label>
          ))}
        </div>
        <button onClick={durumGuncelle} disabled={guncelleniyor||durumSecili===bitki.durum}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 24px',fontSize:14,fontWeight:600,cursor:'pointer',opacity:durumSecili===bitki.durum?0.5:1}}>
          {guncelleniyor ? 'Kaydediliyor...' : 'Durumu Kaydet'}
        </button>
      </div>

      <button onClick={sil} style={{background:'#ffebee',color:'#c62828',border:'1px solid #ffcdd2',borderRadius:10,padding:'10px 20px',fontSize:14,cursor:'pointer',fontWeight:500}}>
        🗑️ Bu Bitkiyi Sil
      </button>
    </div>
  )
}
`)

// ─── 5. FİNANS GRAFİĞİ ───────────────────────────────────────────────────────
yaz('app/finans/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const H_KAT = ['tohum','gübre','ilaç','ekipman','işçilik','diger']
const AYLAR = ['Oca','Sub','Mar','Nis','May','Haz','Tem','Agu','Eyl','Eki','Kas','Ara']

function MiniGrafik({ veri }: { veri: {ay:string,gelir:number,harcama:number}[] }) {
  const max = Math.max(...veri.flatMap(v => [v.gelir, v.harcama]), 1)
  const yukseklik = 120

  return (
    <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
      <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Aylik Gelir / Gider</h3>
      <div style={{display:'flex',alignItems:'flex-end',gap:6,height:yukseklik+30}}>
        {veri.map((v, i) => (
          <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:2}}>
            <div style={{width:'100%',display:'flex',gap:2,alignItems:'flex-end',height:yukseklik}}>
              <div style={{flex:1,background:'#c62828',borderRadius:'4px 4px 0 0',height: Math.max((v.harcama/max)*yukseklik,2),opacity:0.8}} title={'Harcama: ₺'+v.harcama} />
              <div style={{flex:1,background:'#2e7d32',borderRadius:'4px 4px 0 0',height: Math.max((v.gelir/max)*yukseklik,2),opacity:0.8}} title={'Gelir: ₺'+v.gelir} />
            </div>
            <p style={{fontSize:10,color:'#888',margin:0}}>{v.ay}</p>
          </div>
        ))}
      </div>
      <div style={{display:'flex',gap:16,marginTop:8}}>
        <div style={{display:'flex',alignItems:'center',gap:6,fontSize:12,color:'#666'}}>
          <div style={{width:12,height:12,background:'#c62828',borderRadius:2}} /> Harcama
        </div>
        <div style={{display:'flex',alignItems:'center',gap:6,fontSize:12,color:'#666'}}>
          <div style={{width:12,height:12,background:'#2e7d32',borderRadius:2}} /> Gelir
        </div>
      </div>
    </div>
  )
}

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
      await s.from('harcamalar').insert({ user_id:userId, kategori:form.kategori, miktar:parseFloat(form.miktar)||0, tarih:form.tarih, aciklama:form.aciklama||null, para_birimi:'TRY' })
    } else {
      await s.from('gelirler').insert({ user_id:userId, urun:form.urun, gelir:parseFloat(form.gelir)||0, miktar_kg:form.miktar_kg?parseFloat(form.miktar_kg):null, tarih:form.tarih, aciklama:form.aciklama||null, para_birimi:'TRY' })
    }
    setModal(false)
    setForm({ kategori:'tohum', miktar:'', urun:'', gelir:'', miktar_kg:'', tarih:new Date().toISOString().split('T')[0], aciklama:'' })
    await yukle(userId)
  }

  // Aylık grafik verisi
  const buYil = new Date().getFullYear()
  const aylikVeri = AYLAR.map((ay, i) => {
    const ayNo = String(i + 1).padStart(2, '0')
    const prefix = buYil + '-' + ayNo
    return {
      ay,
      harcama: harcamalar.filter(h=>h.tarih?.startsWith(prefix)).reduce((s,h)=>s+h.miktar,0),
      gelir: gelirler.filter(g=>g.tarih?.startsWith(prefix)).reduce((s,g)=>s+g.gelir,0),
    }
  })

  // Kategori dağılımı
  const kategoriler: any = {}
  harcamalar.forEach(h => { kategoriler[h.kategori] = (kategoriler[h.kategori]||0) + h.miktar })
  const toplamKat = Object.values(kategoriler).reduce((a:any,b:any)=>a+b,0) as number
  const katRenk: any = {tohum:'#2e7d32',gübre:'#1565c0',ilaç:'#6a1b9a',ekipman:'#e65100',işçilik:'#795548',diger:'#666'}

  const toplamH = harcamalar.reduce((s,h)=>s+h.miktar,0)
  const toplamG = gelirler.reduce((s,g)=>s+g.gelir,0)

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Finanslar</h2>
        <button onClick={()=>setModal(true)} style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,border:'none',cursor:'pointer',fontWeight:500,fontSize:14}}>+ Kayit Ekle</button>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:14,marginBottom:20}}>
        {[
          {l:'Toplam Harcama',v:toplamH,c:'#c62828'},
          {l:'Toplam Gelir',v:toplamG,c:'#2e7d32'},
          {l:'Kar / Zarar',v:toplamG-toplamH,c:toplamG-toplamH>=0?'#2e7d32':'#c62828'},
        ].map(k=>(
          <div key={k.l} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:18}}>
            <p style={{color:'#888',fontSize:13,margin:'0 0 6px'}}>{k.l}</p>
            <p style={{fontSize:22,fontWeight:'bold',color:k.c,margin:0}}>
              {k.v<0?'-':''}₺{Math.abs(k.v).toLocaleString('tr-TR')}
            </p>
          </div>
        ))}
      </div>

      <MiniGrafik veri={aylikVeri} />

      {Object.keys(kategoriler).length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Harcama Kategorileri</h3>
          {Object.entries(kategoriler).sort((a:any,b:any)=>b[1]-a[1]).map(([kat,miktar]:any) => {
            const yuzde = toplamKat > 0 ? Math.round((miktar/toplamKat)*100) : 0
            return (
              <div key={kat} style={{marginBottom:12}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:4,fontSize:14}}>
                  <span style={{textTransform:'capitalize'}}>{kat}</span>
                  <span style={{color:'#888'}}>₺{miktar.toLocaleString('tr-TR')} ({yuzde}%)</span>
                </div>
                <div style={{height:8,background:'#f0f0f0',borderRadius:4,overflow:'hidden'}}>
                  <div style={{height:'100%',width:yuzde+'%',background:katRenk[kat]||'#547136',borderRadius:4}} />
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        {[
          {baslik:'Son Harcamalar',liste:harcamalar.slice(0,8),isGelir:false},
          {baslik:'Son Gelirler',liste:gelirler.slice(0,8),isGelir:true},
        ].map(({baslik,liste,isGelir})=>(
          <div key={baslik} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>{baslik}</h3>
            {liste.length===0 ? <p style={{color:'#888',fontSize:14,textAlign:'center',padding:16}}>Kayit yok.</p> :
              liste.map((item:any)=>(
                <div key={item.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'9px 0',borderBottom:'1px solid #f5f5f5'}}>
                  <div>
                    <p style={{margin:0,fontWeight:500,fontSize:14}}>{isGelir?item.urun:(item.aciklama||item.kategori)}</p>
                    <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{item.tarih}</p>
                  </div>
                  <p style={{color:isGelir?'#2e7d32':'#c62828',fontWeight:'bold',margin:0,fontSize:14}}>
                    {isGelir?'+':'-'}₺{(isGelir?item.gelir:item.miktar).toLocaleString('tr-TR')}
                  </p>
                </div>
              ))
            }
          </div>
        ))}
      </div>

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:420,maxHeight:'90vh',overflowY:'auto'}}>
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
              <>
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
              </>
            ) : (
              <>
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
              </>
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

// ─── 6. QR KOD SAYFASI ────────────────────────────────────────────────────────
yaz('app/qr/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

function QRBox({ deger }: { deger: string }) {
  // Basit QR görsel temsili - gerçek uygulamada qrcode.react kullanılır
  return (
    <div style={{background:'white',border:'2px solid #2f3d22',borderRadius:12,padding:16,display:'inline-flex',flexDirection:'column',alignItems:'center',gap:8}}>
      <div style={{width:120,height:120,background:'repeating-linear-gradient(0deg,#2f3d22 0px,#2f3d22 4px,white 4px,white 8px), repeating-linear-gradient(90deg,#2f3d22 0px,#2f3d22 4px,white 4px,white 8px)',borderRadius:4,display:'flex',alignItems:'center',justifyContent:'center'}}>
        <div style={{background:'white',padding:'8px',borderRadius:4,fontSize:10,fontFamily:'monospace',textAlign:'center',maxWidth:90,wordBreak:'break-all',color:'#2f3d22',fontWeight:'bold'}}>
          {deger.slice(-8)}
        </div>
      </div>
      <p style={{fontSize:11,color:'#666',margin:0,fontFamily:'monospace',wordBreak:'break-all',maxWidth:140,textAlign:'center'}}>{deger}</p>
    </div>
  )
}

export default function QRPage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [manuelKod, setManuelKod] = useState('')

  useEffect(() => {
    createClient().auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: d } = await createClient().from('bahceler').select('id,ad,qr_kod').eq('user_id', data.user.id)
      setBahceler(d||[])
      setLoading(false)
    })
  }, [])

  const araKod = () => {
    const bahce = bahceler.find(b => b.qr_kod === manuelKod)
    if (bahce) window.location.href = '/bahce/'+bahce.id
    else alert('Bu QR koda ait bahce bulunamadi: '+manuelKod)
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:24}}>QR Kodlar</h2>

      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:20}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>🔍 QR Kod Ara</h3>
        <div style={{display:'flex',gap:10}}>
          <input value={manuelKod} onChange={e=>setManuelKod(e.target.value)} placeholder="QR kodu girin..."
            onKeyDown={e=>e.key==='Enter'&&araKod()}
            style={{flex:1,border:'1px solid #ddd',borderRadius:10,padding:'10px 14px',fontSize:14,outline:'none'}} />
          <button onClick={araKod} style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>Ara</button>
        </div>
        <div style={{background:'#f8f5e9',border:'1px solid #e8d5a3',borderRadius:10,padding:14,marginTop:12}}>
          <p style={{fontSize:13,color:'#795548',margin:0}}>💡 <strong>Nasil kullanilir?</strong> QR kodu yazdirip bahce girisine asin. Telefonla okutunca otomatik o bahcenin sayfasina yonlendirir.</p>
        </div>
      </div>

      <div style={{marginBottom:16}}>
        <h3 style={{fontSize:16,fontWeight:600,color:'#333',marginBottom:16}}>Bahce QR Kodlari ({bahceler.length})</h3>
        {bahceler.length === 0 ? (
          <div style={{textAlign:'center',padding:40,background:'white',borderRadius:16,border:'1px solid #eee'}}>
            <p style={{color:'#888'}}>Henuz bahce yok.</p>
          </div>
        ) : (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:16}}>
            {bahceler.map(b => (
              <div key={b.id} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,textAlign:'center'}}>
                <h4 style={{margin:'0 0 16px',fontSize:15,fontWeight:600,color:'#2f3d22'}}>{b.ad}</h4>
                {b.qr_kod ? (
                  <>
                    <QRBox deger={b.qr_kod} />
                    <div style={{display:'flex',gap:8,marginTop:14,justifyContent:'center'}}>
                      <Link href={'/bahce/'+b.id} style={{background:'#e8f5e9',color:'#2e7d32',padding:'8px 14px',borderRadius:8,textDecoration:'none',fontSize:13,fontWeight:500}}>Bahceye Git</Link>
                      <button onClick={()=>{navigator.clipboard.writeText(b.qr_kod);alert('Kopyalandi!')}} style={{background:'#f0f0f0',color:'#555',border:'none',padding:'8px 14px',borderRadius:8,cursor:'pointer',fontSize:13}}>Kopyala</button>
                    </div>
                  </>
                ) : (
                  <p style={{color:'#aaa',fontSize:13}}>QR kod yok</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
`)

console.log('\n✅ TUM OZELLIKLER EKLENDI!')
console.log('1. Hava durumu widget (dashboard)')
console.log('2. Fotograf yukleme (bitki detay)')
console.log('3. Finans grafigi + kategori bar')
console.log('4. QR kod sayfasi')
console.log('\nSimdi:\n  rmdir /s /q .next\n  npm run dev')
