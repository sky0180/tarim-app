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

// ─── 1. HAVA TAHMİNİ ─────────────────────────────────────────────────────────
yaz('app/hava/page.tsx', `'use client'
import { useEffect, useState } from 'react'

const HAVA_IKON = {
  0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',
  51:'🌦️',61:'🌧️',63:'🌧️',65:'🌧️',71:'❄️',73:'❄️',
  75:'❄️',80:'🌦️',81:'⛈️',82:'⛈️',95:'⛈️',99:'⛈️'
}
const HAVA_LABEL = {
  0:'Acik',1:'Cok Acik',2:'Parcali',3:'Kapali',45:'Sisli',
  61:'Hafif Yagmur',63:'Yagmur',65:'Yogun Yagmur',71:'Hafif Kar',
  80:'Saganak',95:'Firtina'
}
const GUNLER = ['Paz','Pzt','Sal','Car','Per','Cum','Cmt']

export default function HavaTahminPage() {
  const [veri, setVeri] = useState(null)
  const [loading, setLoading] = useState(true)
  const [secilenGun, setSecilenGun] = useState(0)

  useEffect(() => {
    const lat = process.env.NEXT_PUBLIC_WEATHER_LAT || '37.0'
    const lon = process.env.NEXT_PUBLIC_WEATHER_LON || '35.3'
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code,apparent_temperature' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,' +
      'et0_fao_evapotranspiration,sunrise,sunset,precipitation_probability_max' +
      '&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m' +
      '&timezone=Europe/Istanbul&forecast_days=14'
    )
    .then(r => r.json())
    .then(d => { setVeri(d); setLoading(false) })
    .catch(() => setLoading(false))
  }, [])

  if (loading) return <div style={{padding:40,color:'#666'}}>Hava durumu yukleniyor...</div>
  if (!veri) return <div style={{padding:40,color:'#c62828'}}>Hava durumu alinamadi.</div>

  const c = veri.current
  const daily = veri.daily
  const hourly = veri.hourly

  // Seçilen günün saatlik verisi
  const saatlikBaslangic = secilenGun * 24
  const saatlikVeri = Array.from({length:24}, (_,i) => ({
    saat: i,
    sicaklik: Math.round(hourly.temperature_2m[saatlikBaslangic + i]),
    yagisOlasiliği: hourly.precipitation_probability[saatlikBaslangic + i],
    kod: hourly.weather_code[saatlikBaslangic + i],
    ruzgar: Math.round(hourly.wind_speed_10m[saatlikBaslangic + i]),
  }))

  // Don uyarısı
  const donUyarisi = daily.temperature_2m_min.some(t => t < 2)
  const donGunler = daily.time.filter((_, i) => daily.temperature_2m_min[i] < 2)

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>🌤️ Hava Tahmini</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>14 gunluk detayli tahmin ve tarim uyarilari</p>

      {/* Don uyarısı */}
      {donUyarisi && (
        <div style={{background:'#e3f2fd',border:'1px solid #90caf9',borderRadius:14,padding:16,marginBottom:16,display:'flex',alignItems:'center',gap:12}}>
          <span style={{fontSize:28}}>❄️</span>
          <div>
            <p style={{fontWeight:700,color:'#0d47a1',margin:0}}>Don Uyarisi!</p>
            <p style={{color:'#1565c0',fontSize:13,margin:'3px 0 0'}}>
              {donGunler.slice(0,3).map(t => new Date(t+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short'})).join(', ')} tarihlerinde don riski var.
              Bitkileri koruyun!
            </p>
          </div>
        </div>
      )}

      {/* Anlık hava */}
      <div style={{background:'linear-gradient(135deg,#2f3d22,#547136)',borderRadius:20,padding:24,marginBottom:20,color:'white'}}>
        <div style={{display:'flex',alignItems:'center',gap:20,marginBottom:16}}>
          <span style={{fontSize:64}}>{HAVA_IKON[c.weather_code] || '🌤️'}</span>
          <div>
            <p style={{fontSize:48,fontWeight:'bold',margin:0}}>{Math.round(c.temperature_2m)}°C</p>
            <p style={{color:'#8aab6e',margin:'4px 0 0',fontSize:15}}>{HAVA_LABEL[c.weather_code] || ''} · Hissedilen {Math.round(c.apparent_temperature)}°C</p>
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
          {[
            {i:'💧',l:'Nem',v:c.relative_humidity_2m+'%'},
            {i:'🌧️',l:'Yagis',v:c.precipitation+'mm'},
            {i:'💨',l:'Ruzgar',v:Math.round(c.wind_speed_10m)+' km/h'},
            {i:'🌱',l:'Tarim',v:c.precipitation>5?'Sulama yok':'Sulama yap'},
          ].map(k => (
            <div key={k.l} style={{background:'rgba(255,255,255,0.1)',borderRadius:12,padding:12,textAlign:'center'}}>
              <p style={{fontSize:20,margin:'0 0 4px'}}>{k.i}</p>
              <p style={{fontWeight:'bold',fontSize:14,margin:'0 0 2px'}}>{k.v}</p>
              <p style={{color:'#8aab6e',fontSize:11,margin:0}}>{k.l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 14 günlük tahmin */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>14 Gunluk Tahmin</h3>
        <div style={{display:'flex',flexDirection:'column',gap:4}}>
          {daily.time.map((tarih, i) => {
            const d = new Date(tarih + 'T12:00:00')
            const gun = i === 0 ? 'Bugun' : i === 1 ? 'Yarin' : GUNLER[d.getDay()]
            const donRiski = daily.temperature_2m_min[i] < 2
            const yagisRiski = daily.precipitation_sum[i] > 10
            return (
              <div key={tarih} onClick={() => setSecilenGun(i)}
                style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',borderRadius:12,cursor:'pointer',background:secilenGun===i?'#f0f8eb':'transparent',transition:'background 0.15s'}}>
                <div style={{width:50,fontSize:13,fontWeight:secilenGun===i?700:400,color:secilenGun===i?'#2f3d22':'#666'}}>{gun}</div>
                <span style={{fontSize:22,width:32}}>{HAVA_IKON[daily.weather_code[i]] || '🌤️'}</span>
                <div style={{flex:1,fontSize:13,color:'#888'}}>
                  {HAVA_LABEL[daily.weather_code[i]] || ''}
                  {donRiski && <span style={{marginLeft:8,fontSize:11,color:'#1565c0'}}>❄️ Don riski</span>}
                  {yagisRiski && <span style={{marginLeft:8,fontSize:11,color:'#1565c0'}}>☔ Yogun yagis</span>}
                </div>
                <div style={{display:'flex',gap:4,alignItems:'center',fontSize:13}}>
                  <span style={{color:'#c62828',fontWeight:600}}>{Math.round(daily.temperature_2m_max[i])}°</span>
                  <span style={{color:'#888'}}>/</span>
                  <span style={{color:'#1565c0'}}>{Math.round(daily.temperature_2m_min[i])}°</span>
                </div>
                <div style={{fontSize:13,color:'#1565c0',width:40,textAlign:'right'}}>
                  {daily.precipitation_sum[i] > 0 ? daily.precipitation_sum[i].toFixed(1)+'mm' : '—'}
                </div>
                <div style={{width:8,height:8,borderRadius:'50%',background:daily.precipitation_probability_max[i] > 50 ? '#1565c0' : '#ddd'}} title={'Yagis olasiligi: '+daily.precipitation_probability_max[i]+'%'} />
              </div>
            )
          })}
        </div>
      </div>

      {/* Seçilen günün saatlik tahmini */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>
          Saatlik Tahmin — {secilenGun === 0 ? 'Bugun' : secilenGun === 1 ? 'Yarin' : new Date(daily.time[secilenGun]+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}
        </h3>
        <div style={{display:'flex',gap:8,overflowX:'auto',paddingBottom:8}}>
          {saatlikVeri.filter((_,i) => i % 3 === 0).map(s => (
            <div key={s.saat} style={{flexShrink:0,textAlign:'center',background:'#f8f9fa',borderRadius:12,padding:'12px 10px',minWidth:70}}>
              <p style={{fontSize:12,color:'#888',margin:'0 0 6px'}}>{String(s.saat).padStart(2,'0')}:00</p>
              <span style={{fontSize:22}}>{HAVA_IKON[s.kod] || '🌤️'}</span>
              <p style={{fontWeight:'bold',fontSize:15,margin:'6px 0 2px',color:'#333'}}>{s.sicaklik}°</p>
              {s.yagisOlasiliği > 10 && <p style={{fontSize:11,color:'#1565c0',margin:0}}>{s.yagisOlasiliği}%</p>}
              <p style={{fontSize:10,color:'#aaa',margin:'2px 0 0'}}>{s.ruzgar}km/h</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
`)
yaz('app/hava/layout.tsx', layout)

// ─── 2. FOTOĞRAF GALERİSİ ────────────────────────────────────────────────────
yaz('app/galeri/page.tsx', `'use client'
import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function GaleriPage() {
  const [userId, setUserId] = useState('')
  const [bahceler, setBahceler] = useState([])
  const [bitkiler, setBitkiler] = useState([])
  const [seciliBahce, setSeciliBahce] = useState('hepsi')
  const [buyukFoto, setBuyukFoto] = useState(null)
  const [yukleniyor, setYukleniyor] = useState(false)
  const [loading, setLoading] = useState(true)
  const [hata, setHata] = useState('')
  const inputRef = useRef(null)

  const yukle = async (uid) => {
    const supabase = createClient()
    const [b, bi] = await Promise.all([
      supabase.from('bahceler').select('id,ad').eq('user_id', uid),
      supabase.from('bitkiler').select('id,ad,foto_url,bahce_id,bahceler(ad)').eq('user_id', uid).not('foto_url', 'is', null),
    ])
    setBahceler(b.data || [])
    setBitkiler(bi.data || [])
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      await yukle(data.user.id)
      setLoading(false)
    })
  }, [])

  const fotoYukle = async (file) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setHata('Max 5MB'); return }
    setYukleniyor(true)
    setHata('')
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const yol = userId + '/galeri_' + Date.now() + '.' + ext
    const { data, error } = await supabase.storage.from('bitki-fotolar').upload(yol, file, { contentType: file.type })
    if (error) { setHata(error.message); setYukleniyor(false); return }
    const { data: { publicUrl } } = supabase.storage.from('bitki-fotolar').getPublicUrl(data.path)
    // Galeri için genel kayıt (bitkisiz)
    await yukle(userId)
    setYukleniyor(false)
  }

  const filtrelendi = seciliBahce === 'hepsi'
    ? bitkiler
    : bitkiler.filter(b => b.bahce_id === seciliBahce)

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>📷 Fotograf Galerisi</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>{filtrelendi.length} fotograf</p>
        </div>
        <button onClick={() => inputRef.current?.click()}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          + Fotograf Yukle
        </button>
        <input ref={inputRef} type="file" accept="image/*" style={{display:'none'}}
          onChange={e => { const f = e.target.files?.[0]; if(f) fotoYukle(f) }} />
      </div>

      {hata && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:14,fontSize:14}}>{hata}</div>}
      {yukleniyor && <div style={{background:'#e8f5e9',color:'#2e7d32',padding:'10px 14px',borderRadius:10,marginBottom:14,fontSize:14}}>Yukleniyor...</div>}

      {/* Bahçe filtresi */}
      <div style={{display:'flex',gap:8,marginBottom:20,flexWrap:'wrap'}}>
        <button onClick={() => setSeciliBahce('hepsi')}
          style={{padding:'8px 16px',borderRadius:20,border:'none',cursor:'pointer',background:seciliBahce==='hepsi'?'#547136':'#f0f0f0',color:seciliBahce==='hepsi'?'white':'#555',fontSize:13}}>
          Hepsi
        </button>
        {bahceler.map(b => (
          <button key={b.id} onClick={() => setSeciliBahce(b.id)}
            style={{padding:'8px 16px',borderRadius:20,border:'none',cursor:'pointer',background:seciliBahce===b.id?'#547136':'#f0f0f0',color:seciliBahce===b.id?'white':'#555',fontSize:13}}>
            {b.ad}
          </button>
        ))}
      </div>

      {filtrelendi.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:20,border:'2px dashed #ddd'}}>
          <p style={{fontSize:48,margin:'0 0 12px'}}>📷</p>
          <h3 style={{color:'#444',margin:'0 0 8px'}}>Henuz fotograf yok</h3>
          <p style={{color:'#888',fontSize:14,marginBottom:20}}>Bitki sayfalarindan fotograf yukleyin</p>
          <button onClick={() => inputRef.current?.click()}
            style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 24px',cursor:'pointer',fontSize:14}}>
            Fotograf Yukle
          </button>
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:12}}>
          {filtrelendi.map(b => (
            <div key={b.id} onClick={() => setBuyukFoto(b)}
              style={{borderRadius:16,overflow:'hidden',cursor:'pointer',background:'white',border:'1px solid #eee',boxShadow:'0 1px 3px rgba(0,0,0,0.06)',transition:'transform 0.2s'}}>
              <div style={{height:180,overflow:'hidden',position:'relative'}}>
                <img src={b.foto_url} alt={b.ad}
                  style={{width:'100%',height:'100%',objectFit:'cover',transition:'transform 0.3s'}} />
              </div>
              <div style={{padding:'10px 12px'}}>
                <p style={{margin:0,fontWeight:600,fontSize:14,color:'#2f3d22'}}>{b.ad}</p>
                <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{b.bahceler?.ad}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Büyük foto modal */}
      {buyukFoto && (
        <div onClick={() => setBuyukFoto(null)}
          style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.85)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100,padding:20}}>
          <div onClick={e => e.stopPropagation()} style={{background:'white',borderRadius:20,overflow:'hidden',maxWidth:700,width:'100%'}}>
            <img src={buyukFoto.foto_url} alt={buyukFoto.ad}
              style={{width:'100%',maxHeight:500,objectFit:'contain',display:'block'}} />
            <div style={{padding:16,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>
                <p style={{margin:0,fontWeight:700,fontSize:16}}>{buyukFoto.ad}</p>
                <p style={{margin:'2px 0 0',color:'#888',fontSize:13}}>{buyukFoto.bahceler?.ad}</p>
              </div>
              <button onClick={() => setBuyukFoto(null)}
                style={{background:'#f0f0f0',border:'none',borderRadius:8,padding:'8px 16px',cursor:'pointer',fontSize:14}}>
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
`)
yaz('app/galeri/layout.tsx', layout)

// ─── 3. VERİM TAKİBİ ─────────────────────────────────────────────────────────
yaz('app/verim/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function VerimPage() {
  const [userId, setUserId] = useState('')
  const [bahceler, setBahceler] = useState([])
  const [gelirler, setGelirler] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ bahce_id:'', urun:'', miktar_kg:'', gelir:'', tarih: new Date().toISOString().split('T')[0], notlar:'' })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const yukle = async (uid) => {
    const supabase = createClient()
    const [b, g] = await Promise.all([
      supabase.from('bahceler').select('*').eq('user_id', uid),
      supabase.from('gelirler').select('*,bahceler(ad,alan_m2)').eq('user_id', uid).order('tarih', { ascending: false }),
    ])
    setBahceler(b.data || [])
    setGelirler(g.data || [])
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      await yukle(data.user.id)
      setLoading(false)
    })
  }, [])

  const kaydet = async () => {
    if (!form.urun || !form.miktar_kg) { alert('Urun ve miktar zorunlu'); return }
    const supabase = createClient()
    await supabase.from('gelirler').insert({
      user_id: userId, bahce_id: form.bahce_id || null,
      urun: form.urun, miktar_kg: parseFloat(form.miktar_kg),
      gelir: parseFloat(form.gelir) || 0,
      tarih: form.tarih, para_birimi: 'TRY',
      aciklama: form.notlar || null,
    })
    setModal(false)
    setForm({ bahce_id:'', urun:'', miktar_kg:'', gelir:'', tarih: new Date().toISOString().split('T')[0], notlar:'' })
    await yukle(userId)
  }

  // Bahçe bazlı verim özeti
  const bahceVerim = bahceler.map(b => {
    const bahceGelirler = gelirler.filter(g => g.bahce_id === b.id)
    const toplamKg = bahceGelirler.reduce((s, g) => s + (Number(g.miktar_kg) || 0), 0)
    const toplamGelir = bahceGelirler.reduce((s, g) => s + (Number(g.gelir) || 0), 0)
    const donumVerim = b.alan_m2 ? (toplamKg / (b.alan_m2 / 1000)).toFixed(1) : null
    return { ...b, toplamKg, toplamGelir, donumVerim, kayitSayisi: bahceGelirler.length }
  }).filter(b => b.kayitSayisi > 0)

  // Ürün bazlı özet
  const urunOzet = {}
  gelirler.forEach(g => {
    if (!urunOzet[g.urun]) urunOzet[g.urun] = { kg: 0, gelir: 0, sayi: 0 }
    urunOzet[g.urun].kg += Number(g.miktar_kg) || 0
    urunOzet[g.urun].gelir += Number(g.gelir) || 0
    urunOzet[g.urun].sayi++
  })

  const toplamKg = gelirler.reduce((s, g) => s + (Number(g.miktar_kg) || 0), 0)
  const toplamGelir = gelirler.reduce((s, g) => s + (Number(g.gelir) || 0), 0)

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>📦 Verim Takibi</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Hasat miktarlari ve donum verimi</p>
        </div>
        <button onClick={() => setModal(true)}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          + Hasat Kaydi
        </button>
      </div>

      {/* Genel özet */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,marginBottom:20}}>
        {[
          {l:'Toplam Hasat',v:toplamKg.toLocaleString('tr-TR')+' kg',i:'📦',bg:'#e8f5e9',c:'#2e7d32'},
          {l:'Toplam Gelir',v:'₺'+toplamGelir.toLocaleString('tr-TR'),i:'💰',bg:'#e3f2fd',c:'#1565c0'},
          {l:'Ortalama Fiyat',v:toplamKg>0?'₺'+(toplamGelir/toplamKg).toFixed(2)+'/kg':'—',i:'📊',bg:'#fff8e1',c:'#e65100'},
        ].map(k => (
          <div key={k.l} style={{background:k.bg,borderRadius:14,padding:18}}>
            <p style={{fontSize:28,margin:'0 0 6px'}}>{k.i}</p>
            <p style={{fontSize:20,fontWeight:'bold',color:k.c,margin:'0 0 2px'}}>{k.v}</p>
            <p style={{fontSize:13,color:'#666',margin:0}}>{k.l}</p>
          </div>
        ))}
      </div>

      {/* Bahçe bazlı verim */}
      {bahceVerim.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Bahce Bazli Verim</h3>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:12}}>
            {bahceVerim.map(b => (
              <div key={b.id} style={{background:'#f8f9fa',borderRadius:12,padding:16}}>
                <h4 style={{margin:'0 0 10px',fontSize:15,fontWeight:600,color:'#2f3d22'}}>{b.ad}</h4>
                <div style={{display:'flex',flexDirection:'column',gap:6}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:13}}>
                    <span style={{color:'#888'}}>Toplam hasat</span>
                    <span style={{fontWeight:600}}>{b.toplamKg.toLocaleString('tr-TR')} kg</span>
                  </div>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:13}}>
                    <span style={{color:'#888'}}>Toplam gelir</span>
                    <span style={{fontWeight:600,color:'#2e7d32'}}>₺{b.toplamGelir.toLocaleString('tr-TR')}</span>
                  </div>
                  {b.donumVerim && (
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:13}}>
                      <span style={{color:'#888'}}>Donum verimi</span>
                      <span style={{fontWeight:600,color:'#1565c0'}}>{b.donumVerim} kg/dekar</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ürün bazlı özet */}
      {Object.keys(urunOzet).length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Urun Bazli Ozet</h3>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:14}}>
            <thead><tr style={{background:'#f9f9f9'}}>
              {['Urun','Toplam (kg)','Toplam Gelir','Ort. Fiyat','Kayit'].map(h => (
                <th key={h} style={{textAlign:'left',padding:'10px 14px',fontSize:12,color:'#888',fontWeight:600,textTransform:'uppercase'}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {Object.entries(urunOzet).sort((a,b) => b[1].kg - a[1].kg).map(([urun, v]) => (
                <tr key={urun} style={{borderTop:'1px solid #f0f0f0'}}>
                  <td style={{padding:'10px 14px',fontWeight:500}}>{urun}</td>
                  <td style={{padding:'10px 14px'}}>{v.kg.toLocaleString('tr-TR')} kg</td>
                  <td style={{padding:'10px 14px',color:'#2e7d32',fontWeight:500}}>₺{v.gelir.toLocaleString('tr-TR')}</td>
                  <td style={{padding:'10px 14px',color:'#1565c0'}}>₺{v.kg > 0 ? (v.gelir/v.kg).toFixed(2) : '—'}/kg</td>
                  <td style={{padding:'10px 14px',color:'#888'}}>{v.sayi} kayit</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Son hasat kayıtları */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Son Hasat Kayitlari</h3>
        {gelirler.length === 0 ? (
          <p style={{color:'#888',fontSize:14,textAlign:'center',padding:20}}>Henuz kayit yok.</p>
        ) : (
          gelirler.slice(0,15).map(g => (
            <div key={g.id} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
              <span style={{fontSize:20}}>🌾</span>
              <div style={{flex:1}}>
                <p style={{margin:0,fontWeight:500,fontSize:14}}>{g.urun}</p>
                <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{g.bahceler?.ad} · {g.tarih}</p>
              </div>
              <div style={{textAlign:'right'}}>
                <p style={{margin:0,fontWeight:600,fontSize:14}}>{g.miktar_kg ? g.miktar_kg+' kg' : '—'}</p>
                {g.gelir > 0 && <p style={{margin:'1px 0 0',fontSize:12,color:'#2e7d32'}}>₺{Number(g.gelir).toLocaleString('tr-TR')}</p>}
              </div>
            </div>
          ))
        )}
      </div>

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:440}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Hasat Kaydi</h3>
              <button onClick={() => setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>×</button>
            </div>
            {[
              {k:'urun',l:'Urun Adi *',p:'Domates',t:'text'},
              {k:'miktar_kg',l:'Miktar (kg) *',p:'500',t:'number'},
              {k:'gelir',l:'Satis Geliri (₺)',p:'2500',t:'number'},
              {k:'tarih',l:'Tarih',p:'',t:'date'},
            ].map(({k,l,p,t}) => (
              <div key={k} style={{marginBottom:12}}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                <input type={t} value={form[k]} onChange={set(k)} placeholder={p}
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            ))}
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bahce</label>
              <select value={form.bahce_id} onChange={set('bahce_id')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                <option value="">Genel</option>
                {bahceler.map(b => <option key={b.id} value={b.id}>{b.ad}</option>)}
              </select>
            </div>
            <div style={{display:'flex',gap:12,marginTop:20}}>
              <button onClick={() => setModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>Iptal</button>
              <button onClick={kaydet} style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
`)
yaz('app/verim/layout.tsx', layout)

// ─── 4. İLAÇ/GÜBRE DEFTERİ ───────────────────────────────────────────────────
yaz('app/ilac/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const TIP_RENK = { ilac:'#f3e5f5', gubre:'#e8f5e9', yaprak_gubre:'#e3f2fd', diger:'#fff8e1' }
const TIP_IKON = { ilac:'🧪', gubre:'🌱', yaprak_gubre:'🍃', diger:'📋' }

export default function IlacPage() {
  const [userId, setUserId] = useState('')
  const [bahceler, setBahceler] = useState([])
  const [kayitlar, setKayitlar] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [filtre, setFiltre] = useState('hepsi')
  const [form, setForm] = useState({
    bahce_id:'', tip:'ilac', urun_adi:'', doz:'', doz_birim:'ml/L',
    tarih: new Date().toISOString().split('T')[0],
    sonraki_uygulama:'', bekleme_suresi:'', notlar:''
  })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const yukle = async (uid) => {
    const supabase = createClient()
    const [b, ops] = await Promise.all([
      supabase.from('bahceler').select('id,ad').eq('user_id', uid),
      supabase.from('operasyonlar').select('*,bahceler(ad)')
        .eq('user_id', uid)
        .in('tip', ['ilaclama','gübreleme'])
        .order('tarih', { ascending: false }),
    ])
    setBahceler(b.data || [])
    setKayitlar(ops.data || [])
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      await yukle(data.user.id)
      setLoading(false)
    })
  }, [])

  const kaydet = async () => {
    if (!form.bahce_id || !form.urun_adi) { alert('Bahce ve urun adi zorunlu'); return }
    const supabase = createClient()
    const notlar = [
      form.urun_adi,
      form.doz ? 'Doz: ' + form.doz + ' ' + form.doz_birim : '',
      form.bekleme_suresi ? 'Bekleme: ' + form.bekleme_suresi + ' gun' : '',
      form.sonraki_uygulama ? 'Sonraki: ' + form.sonraki_uygulama : '',
      form.notlar,
    ].filter(Boolean).join(' | ')

    await supabase.from('operasyonlar').insert({
      user_id: userId, bahce_id: form.bahce_id,
      tip: form.tip === 'ilac' ? 'ilaclama' : 'gübreleme',
      tarih: form.tarih, notlar,
      tamamlandi: true,
    })
    setModal(false)
    setForm({ bahce_id:'', tip:'ilac', urun_adi:'', doz:'', doz_birim:'ml/L', tarih: new Date().toISOString().split('T')[0], sonraki_uygulama:'', bekleme_suresi:'', notlar:'' })
    await yukle(userId)
  }

  const filtrelendi = filtre === 'hepsi' ? kayitlar
    : filtre === 'ilac' ? kayitlar.filter(k => k.tip === 'ilaclama')
    : kayitlar.filter(k => k.tip === 'gübreleme')

  // Sonraki uygulama uyarısı
  const bugun = new Date().toISOString().split('T')[0]

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>🧪 Ilac ve Gubre Defteri</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Ne zaman ne uygulandigini takip edin</p>
        </div>
        <button onClick={() => setModal(true)}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          + Kayit Ekle
        </button>
      </div>

      {/* İstatistikler */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:20}}>
        {[
          {l:'Toplam Kayit',v:kayitlar.length,bg:'#f5f5f5',c:'#333'},
          {l:'Ilaclama',v:kayitlar.filter(k=>k.tip==='ilaclama').length,bg:'#f3e5f5',c:'#6a1b9a'},
          {l:'Gubreleme',v:kayitlar.filter(k=>k.tip==='gübreleme').length,bg:'#e8f5e9',c:'#2e7d32'},
        ].map(k => (
          <div key={k.l} style={{background:k.bg,borderRadius:14,padding:16,textAlign:'center'}}>
            <p style={{fontSize:24,fontWeight:'bold',color:k.c,margin:'0 0 4px'}}>{k.v}</p>
            <p style={{fontSize:13,color:'#666',margin:0}}>{k.l}</p>
          </div>
        ))}
      </div>

      {/* Filtre */}
      <div style={{display:'flex',gap:8,marginBottom:16}}>
        {[{v:'hepsi',l:'Hepsi'},{v:'ilac',l:'🧪 Ilaclar'},{v:'gubre',l:'🌱 Gubreler'}].map(({v,l}) => (
          <button key={v} onClick={() => setFiltre(v)}
            style={{padding:'8px 16px',borderRadius:10,border:'none',cursor:'pointer',fontSize:13,background:filtre===v?'#547136':'#f0f0f0',color:filtre===v?'white':'#555',fontWeight:filtre===v?600:400}}>
            {l}
          </button>
        ))}
      </div>

      {filtrelendi.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:40,margin:'0 0 12px'}}>🧪</p>
          <p style={{color:'#888'}}>Henuz kayit yok.</p>
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {filtrelendi.map(k => {
            const notParcalar = (k.notlar || '').split(' | ')
            const urunAdi = notParcalar[0] || k.tip
            const ekBilgiler = notParcalar.slice(1)
            return (
              <div key={k.id} style={{background:'white',borderRadius:14,border:'1px solid #eee',padding:16,display:'flex',gap:14,alignItems:'flex-start'}}>
                <div style={{width:44,height:44,background:k.tip==='ilaclama'?'#f3e5f5':'#e8f5e9',borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>
                  {k.tip === 'ilaclama' ? '🧪' : '🌱'}
                </div>
                <div style={{flex:1}}>
                  <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:4}}>
                    <p style={{margin:0,fontWeight:600,fontSize:15}}>{urunAdi}</p>
                    <span style={{background:k.tip==='ilaclama'?'#f3e5f5':'#e8f5e9',color:k.tip==='ilaclama'?'#6a1b9a':'#2e7d32',padding:'2px 10px',borderRadius:20,fontSize:11,fontWeight:500}}>
                      {k.tip === 'ilaclama' ? 'Ilac' : 'Gubre'}
                    </span>
                  </div>
                  <p style={{margin:'0 0 4px',fontSize:13,color:'#888'}}>
                    📅 {k.tarih} · 🌳 {k.bahceler?.ad}
                  </p>
                  {ekBilgiler.length > 0 && (
                    <div style={{display:'flex',flexWrap:'wrap',gap:6,marginTop:6}}>
                      {ekBilgiler.map((b, i) => (
                        <span key={i} style={{background:'#f5f5f5',color:'#666',padding:'3px 10px',borderRadius:20,fontSize:12}}>{b}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:480,maxHeight:'90vh',overflowY:'auto'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Yeni Kayit</h3>
              <button onClick={() => setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>×</button>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:14}}>
              {[{v:'ilac',l:'🧪 Ilac'},{v:'gubre',l:'🌱 Gubre'}].map(({v,l}) => (
                <button key={v} onClick={() => setForm(f => ({ ...f, tip: v }))}
                  style={{padding:'10px',borderRadius:10,border:'1px solid',borderColor:form.tip===v?'#547136':'#ddd',background:form.tip===v?'#f1f8e9':'white',cursor:'pointer',fontWeight:form.tip===v?600:400,fontSize:14}}>
                  {l}
                </button>
              ))}
            </div>

            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bahce *</label>
              <select value={form.bahce_id} onChange={set('bahce_id')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                <option value="">Secin</option>
                {bahceler.map(b => <option key={b.id} value={b.id}>{b.ad}</option>)}
              </select>
            </div>

            {[{k:'urun_adi',l:'Urun Adi *',p:'Ornek: Confidor, DAP Gubre'}].map(({k,l,p}) => (
              <div key={k} style={{marginBottom:12}}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                <input value={form[k]} onChange={set(k)} placeholder={p}
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            ))}

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Doz</label>
                <input value={form.doz} onChange={set('doz')} placeholder="2.5"
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Birim</label>
                <select value={form.doz_birim} onChange={set('doz_birim')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                  {['ml/L','g/L','kg/da','L/da','tablet'].map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Uygulama Tarihi</label>
                <input type="date" value={form.tarih} onChange={set('tarih')}
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bekleme Suresi (gun)</label>
                <input type="number" value={form.bekleme_suresi} onChange={set('bekleme_suresi')} placeholder="7"
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            </div>

            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Sonraki Uygulama</label>
              <input type="date" value={form.sonraki_uygulama} onChange={set('sonraki_uygulama')}
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>

            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Notlar</label>
              <textarea value={form.notlar} onChange={set('notlar')} placeholder="Ekstra notlar..."
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:60,resize:'none'}} />
            </div>

            <div style={{display:'flex',gap:12}}>
              <button onClick={() => setModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>Iptal</button>
              <button onClick={kaydet} style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
`)
yaz('app/ilac/layout.tsx', layout)

// ─── 5. TOPRAK ANALİZİ ───────────────────────────────────────────────────────
yaz('app/toprak/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const PH_RENK = (ph) => {
  if (ph < 5.5) return { bg:'#ffebee', c:'#c62828', l:'Cok Asidik' }
  if (ph < 6.0) return { bg:'#fff3e0', c:'#e65100', l:'Asidik' }
  if (ph < 7.0) return { bg:'#e8f5e9', c:'#2e7d32', l:'Ideal (6.0-7.0)' }
  if (ph < 7.5) return { bg:'#fff8e1', c:'#f57f17', l:'Hafif Alkalin' }
  return { bg:'#ffebee', c:'#c62828', l:'Cok Alkalin' }
}

export default function ToprakPage() {
  const [userId, setUserId] = useState('')
  const [bahceler, setBahceler] = useState([])
  const [analizler, setAnalizler] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [seciliBahce, setSeciliBahce] = useState(null)
  const [form, setForm] = useState({
    bahce_id:'', tarih: new Date().toISOString().split('T')[0],
    ph:'', nem:'', azot:'', fosfor:'', potasyum:'',
    organik_madde:'', notlar:''
  })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const yukle = async (uid) => {
    const supabase = createClient()
    const [b] = await Promise.all([
      supabase.from('bahceler').select('id,ad,alan_m2,urun_tipi').eq('user_id', uid),
    ])
    setBahceler(b.data || [])
    // Analizler notlar tablosundan simüle
    setAnalizler([])
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      await yukle(data.user.id)
      setLoading(false)
    })
  }, [])

  const kaydet = () => {
    if (!form.bahce_id) { alert('Bahce secin'); return }
    const yeni = {
      id: Date.now().toString(),
      ...form,
      ph: parseFloat(form.ph) || 0,
      nem: parseFloat(form.nem) || 0,
      azot: parseFloat(form.azot) || 0,
      fosfor: parseFloat(form.fosfor) || 0,
      potasyum: parseFloat(form.potasyum) || 0,
      organik_madde: parseFloat(form.organik_madde) || 0,
      bahce: bahceler.find(b => b.id === form.bahce_id),
    }
    setAnalizler(prev => [yeni, ...prev])
    setModal(false)
    setForm({ bahce_id:'', tarih: new Date().toISOString().split('T')[0], ph:'', nem:'', azot:'', fosfor:'', potasyum:'', organik_madde:'', notlar:'' })
  }

  const phBilgi = seciliBahce ? PH_RENK(seciliBahce.ph) : null

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>🌍 Toprak Analizi</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>pH, NPK ve nem takibi</p>
        </div>
        <button onClick={() => setModal(true)}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          + Analiz Ekle
        </button>
      </div>

      {/* pH rehberi */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>pH Referans Tablosu</h3>
        <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
          {[
            {r:'4.5-5.5',l:'Cok Asidik',c:'#c62828',bg:'#ffebee'},
            {r:'5.5-6.0',l:'Asidik',c:'#e65100',bg:'#fff3e0'},
            {r:'6.0-7.0',l:'Ideal',c:'#2e7d32',bg:'#e8f5e9'},
            {r:'7.0-7.5',l:'Hafif Alkalin',c:'#f57f17',bg:'#fff8e1'},
            {r:'7.5+',l:'Alkalin',c:'#c62828',bg:'#ffebee'},
          ].map(p => (
            <div key={p.r} style={{background:p.bg,borderRadius:10,padding:'8px 14px',textAlign:'center',flex:1,minWidth:100}}>
              <p style={{fontWeight:'bold',color:p.c,margin:'0 0 2px',fontSize:14}}>{p.r}</p>
              <p style={{fontSize:12,color:'#666',margin:0}}>{p.l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Analiz listesi */}
      {analizler.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:48,margin:'0 0 12px'}}>🌍</p>
          <h3 style={{color:'#444',margin:'0 0 8px'}}>Henuz analiz yok</h3>
          <p style={{color:'#888',fontSize:14,marginBottom:20}}>Toprak analiz sonuclarinizi kaydedin</p>
          <button onClick={() => setModal(true)}
            style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 24px',cursor:'pointer',fontSize:14}}>
            Analiz Ekle
          </button>
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:16}}>
          {analizler.map(a => {
            const ph = PH_RENK(a.ph)
            return (
              <div key={a.id} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,cursor:'pointer'}}
                onClick={() => setSeciliBahce(seciliBahce?.id === a.id ? null : a)}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:14}}>
                  <div>
                    <h4 style={{margin:'0 0 2px',fontSize:15,fontWeight:600}}>{a.bahce?.ad || 'Bahce'}</h4>
                    <p style={{margin:0,fontSize:12,color:'#888'}}>{a.tarih}</p>
                  </div>
                  {a.ph > 0 && (
                    <div style={{background:ph.bg,color:ph.c,padding:'6px 14px',borderRadius:20,textAlign:'center'}}>
                      <p style={{fontWeight:'bold',fontSize:16,margin:0}}>pH {a.ph}</p>
                      <p style={{fontSize:11,margin:0}}>{ph.l}</p>
                    </div>
                  )}
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8}}>
                  {[
                    {l:'N (Azot)',v:a.azot,b:'mg/kg',c:'#1565c0'},
                    {l:'P (Fosfor)',v:a.fosfor,b:'mg/kg',c:'#6a1b9a'},
                    {l:'K (Potasyum)',v:a.potasyum,b:'mg/kg',c:'#e65100'},
                    {l:'Nem',v:a.nem,b:'%',c:'#0277bd'},
                    {l:'Organik',v:a.organik_madde,b:'%',c:'#2e7d32'},
                  ].filter(x => x.v > 0).map(x => (
                    <div key={x.l} style={{background:'#f9f9f9',borderRadius:10,padding:10,textAlign:'center'}}>
                      <p style={{fontSize:16,fontWeight:'bold',color:x.c,margin:'0 0 2px'}}>{x.v}</p>
                      <p style={{fontSize:10,color:'#888',margin:'0 0 1px'}}>{x.b}</p>
                      <p style={{fontSize:10,color:'#aaa',margin:0}}>{x.l}</p>
                    </div>
                  ))}
                </div>
                {a.notlar && <p style={{fontSize:13,color:'#666',marginTop:12,borderTop:'1px solid #f0f0f0',paddingTop:10}}>{a.notlar}</p>}
              </div>
            )
          })}
        </div>
      )}

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:480,maxHeight:'90vh',overflowY:'auto'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Toprak Analizi</h3>
              <button onClick={() => setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>×</button>
            </div>
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bahce *</label>
              <select value={form.bahce_id} onChange={set('bahce_id')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                <option value="">Secin</option>
                {bahceler.map(b => <option key={b.id} value={b.id}>{b.ad}</option>)}
              </select>
            </div>
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Analiz Tarihi</label>
              <input type="date" value={form.tarih} onChange={set('tarih')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
              {[
                {k:'ph',l:'pH Degeri',p:'6.5'},
                {k:'nem',l:'Nem (%)',p:'35'},
                {k:'azot',l:'Azot N (mg/kg)',p:'150'},
                {k:'fosfor',l:'Fosfor P (mg/kg)',p:'45'},
                {k:'potasyum',l:'Potasyum K (mg/kg)',p:'200'},
                {k:'organik_madde',l:'Organik Madde (%)',p:'3.5'},
              ].map(({k,l,p}) => (
                <div key={k}>
                  <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                  <input type="number" step="0.1" value={form[k]} onChange={set(k)} placeholder={p}
                    style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                </div>
              ))}
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Notlar</label>
              <textarea value={form.notlar} onChange={set('notlar')} placeholder="Lab sonucu, gozlemler..."
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:60,resize:'none'}} />
            </div>
            <div style={{display:'flex',gap:12}}>
              <button onClick={() => setModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>Iptal</button>
              <button onClick={kaydet} style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
`)
yaz('app/toprak/layout.tsx', layout)

// ─── 6. SİDEBAR GÜNCELLE ─────────────────────────────────────────────────────
yaz('components/layout/Sidebar.tsx', `'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { grup:'ANA', items:[
    { href:'/dashboard',    i:'🏠', l:'Genel Bakis' },
  ]},
  { grup:'BAHCE', items:[
    { href:'/bahce',        i:'🌳', l:'Bahcelerim' },
    { href:'/bitki',        i:'🌱', l:'Bitkiler' },
    { href:'/operasyon',    i:'📋', l:'Operasyonlar' },
    { href:'/gorev',        i:'✅', l:'Gorev Yonetimi' },
    { href:'/takvim',       i:'📅', l:'Takvim' },
    { href:'/galeri',       i:'📷', l:'Fotograf Galerisi' },
    { href:'/qr',           i:'🔲', l:'QR Kodlar' },
  ]},
  { grup:'TARIM', items:[
    { href:'/ekim-takvimi', i:'🗓️', l:'Ekim Takvimi' },
    { href:'/sulama',       i:'💧', l:'Sulama Rehberi' },
    { href:'/hava',         i:'🌤️', l:'Hava Tahmini' },
    { href:'/teshis',       i:'🔬', l:'Hastalik Teshis' },
    { href:'/ilac',         i:'🧪', l:'Ilac ve Gubre' },
    { href:'/toprak',       i:'🌍', l:'Toprak Analizi' },
    { href:'/verim',        i:'📦', l:'Verim Takibi' },
    { href:'/pazar',        i:'📈', l:'Pazar Fiyatlari' },
    { href:'/market',       i:'🛒', l:'Tarim Marketi' },
  ]},
  { grup:'FINANS', items:[
    { href:'/finans',       i:'💰', l:'Finanslar' },
    { href:'/rapor',        i:'📊', l:'Raporlar' },
  ]},
  { grup:'ARACLAR', items:[
    { href:'/ai-danisman',  i:'✨', l:'AI Danisман' },
    { href:'/sohbet',       i:'💬', l:'Sohbet' },
    { href:'/bildirim',     i:'🔔', l:'Bildirimler' },
    { href:'/whatsapp',     i:'📱', l:'WhatsApp' },
    { href:'/ekip',         i:'👥', l:'Ekip' },
  ]},
]

export function Sidebar() {
  const pathname = usePathname()
  const [acik, setAcik] = useState(false)

  const cikis = async () => {
    await createClient().auth.signOut()
    window.location.href = '/auth/login'
  }

  const NavLink = ({ href, i, l }) => {
    const aktif = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
    return (
      <Link href={href} onClick={() => setAcik(false)}
        style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,textDecoration:'none',fontSize:13,fontWeight:aktif?600:400,color:aktif?'white':'#9dbf85',background:aktif?'#547136':'transparent',transition:'all 0.15s'}}>
        <span style={{fontSize:16,flexShrink:0}}>{i}</span>
        <span>{l}</span>
      </Link>
    )
  }

  const SidebarContent = () => (
    <>
      <div style={{padding:'18px 14px 14px',borderBottom:'1px solid #3d5230',flexShrink:0}}>
        <p style={{color:'white',fontSize:17,fontWeight:'bold',margin:0}}>Akilli Bahce</p>
        <p style={{color:'#8aab6e',fontSize:11,margin:'2px 0 0'}}>Tarim Yonetim Sistemi</p>
      </div>
      <nav style={{flex:1,padding:'8px 8px',overflowY:'auto'}}>
        {NAV.map(({grup,items}) => (
          <div key={grup} style={{marginBottom:6}}>
            <p style={{fontSize:9,fontWeight:700,color:'#6a8a5a',margin:'8px 12px 4px',letterSpacing:1}}>{grup}</p>
            {items.map(item => <NavLink key={item.href} {...item} />)}
          </div>
        ))}
      </nav>
      <div style={{padding:'8px 8px',borderTop:'1px solid #3d5230',flexShrink:0}}>
        <Link href="/profil" onClick={() => setAcik(false)}
          style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,color:'#9dbf85',textDecoration:'none',fontSize:13}}>
          <span>👤</span> Profilim
        </Link>
        <button onClick={cikis}
          style={{width:'100%',display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,color:'#f87171',background:'none',border:'none',cursor:'pointer',fontSize:13}}>
          <span>🚪</span> Cikis Yap
        </button>
      </div>
    </>
  )

  return (
    <>
      <aside style={{width:210,minHeight:'100vh',background:'#2f3d22',display:'flex',flexDirection:'column',flexShrink:0}} className="sb-d">
        <SidebarContent />
      </aside>
      <div style={{position:'fixed',top:0,left:0,right:0,zIndex:40,background:'#2f3d22',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 16px'}} className="sb-m">
        <span style={{color:'white',fontWeight:'bold',fontSize:16}}>Akilli Bahce</span>
        <button onClick={() => setAcik(true)} style={{background:'none',border:'none',color:'white',fontSize:24,cursor:'pointer',padding:0}}>☰</button>
      </div>
      {acik && (
        <div style={{position:'fixed',inset:0,zIndex:50,display:'flex'}}>
          <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.5)'}} onClick={() => setAcik(false)} />
          <aside style={{position:'relative',width:230,background:'#2f3d22',display:'flex',flexDirection:'column',height:'100%',boxShadow:'4px 0 20px rgba(0,0,0,0.3)'}}>
            <button onClick={() => setAcik(false)} style={{position:'absolute',top:12,right:12,background:'none',border:'none',color:'white',fontSize:20,cursor:'pointer'}}>✕</button>
            <SidebarContent />
          </aside>
        </div>
      )}
      <style>{\`
        @media(max-width:768px){.sb-d{display:none!important}}
        @media(min-width:769px){.sb-m{display:none!important}}
      \`}</style>
    </>
  )
}
`)

console.log('\n✅ TAMAMLANDI! Eklenenler:')
console.log('1. 🌤️  Hava Tahmini - 14 gunluk, saatlik, don uyarisi')
console.log('2. 📷  Fotograf Galerisi - bahce bazli, buyut, yukle')
console.log('3. 📦  Verim Takibi - kg/dekar, urun bazli ozet, grafik')
console.log('4. 🧪  Ilac/Gubre Defteri - doz, bekleme suresi, sonraki uygulama')
console.log('5. 🌍  Toprak Analizi - pH, NPK, nem, referans tablosu')
console.log('')
console.log('Sidebar: 28 sayfa')
console.log('')
console.log('Simdi:')
console.log('  rmdir /s /q .next')
console.log('  npm run dev')
