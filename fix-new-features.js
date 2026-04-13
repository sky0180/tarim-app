const fs = require('fs')

function yaz(yol, icerik) {
  const klasor = yol.split('/').slice(0, -1).join('/')
  if (klasor) fs.mkdirSync(klasor, { recursive: true })
  fs.writeFileSync(yol, icerik, 'utf8')
  console.log('OK:', yol)
}

// ─── 1. TÜRKÇE TARIM TAKVİMİ ─────────────────────────────────────────────────
yaz('app/ekim-takvimi/page.tsx', `'use client'
import { useState } from 'react'

const AYLAR = ['Ocak','Subat','Mart','Nisan','Mayis','Haziran','Temmuz','Agustos','Eylul','Ekim','Kasim','Aralik']

const TAKVIM: Record<string, { ekim: number[], hasat: number[], bakim: string[] }> = {
  'Domates':     { ekim:[2,3],     hasat:[6,7,8,9],    bakim:['Sulama her 2 gunde bir','Kazik destegi gerekmez','Gubre: Azot ve Potasyum'] },
  'Biber':       { ekim:[2,3],     hasat:[7,8,9],      bakim:['Nem sever','Gunes isigi onemli','Kirmizi biberler daha uzun surede olgunlasir'] },
  'Patlican':    { ekim:[2,3,4],   hasat:[7,8,9,10],   bakim:['Sicaklik sever','Bol sulama','Azot gubre'] },
  'Salatalik':   { ekim:[3,4],     hasat:[6,7,8],      bakim:['Cok sulama ister','Sicagi sever','Destek cubugu'] },
  'Marul':       { ekim:[2,3,9,10],hasat:[4,5,11,12],  bakim:['Serin hava tercih eder','Hafif sulama','Azot gubre'] },
  'Ispanak':     { ekim:[2,3,9,10],hasat:[4,5,11],     bakim:['Serin ve nemli ister','Hizli buyur','Bol potasyum'] },
  'Kabak':       { ekim:[4,5],     hasat:[7,8,9],      bakim:['Buyuk yaprak','Bol su','Kompost'] },
  'Fasulye':     { ekim:[4,5],     hasat:[7,8],        bakim:['Azot baglar','Destek cubugu','Orta sulama'] },
  'Elma':        { ekim:[11,12,1], hasat:[8,9,10],     bakim:['Yillik budama','Dondan korunma','Gubrelemede dikkat'] },
  'Armut':       { ekim:[11,12],   hasat:[8,9,10],     bakim:['Budama onemli','Kires sever','Orta sulama'] },
  'Uzum':        { ekim:[11,12,1], hasat:[8,9,10],     bakim:['Budama sanat','Gunes isigi gerekli','Az sulama'] },
  'Zeytin':      { ekim:[10,11],   hasat:[10,11,12],   bakim:['Kurakliga dayanikli','Budama her 2 yilda','Az sulama'] },
  'Bugday':      { ekim:[10,11],   hasat:[6,7],        bakim:['Genis alan gerekir','Azot gubre','Yabani ot kontrolu'] },
  'Misir':       { ekim:[4,5],     hasat:[8,9],        bakim:['Cok sulama','Azot gubre','Yabanci ot temizligi'] },
  'Cicek Lahana':{ ekim:[2,3,8],   hasat:[5,6,11],     bakim:['Serin sever','Bol sulama','Fosfor gubre'] },
  'Havuc':       { ekim:[3,4,8,9], hasat:[6,7,11,12],  bakim:['Derin toprak','Az sulama','Taslarsiz zemin'] },
  'Patates':     { ekim:[2,3,4],   hasat:[6,7,8],      bakim:['Toprak altinda','Bol sulama','Azot ve Potasyum'] },
  'Sogan':       { ekim:[2,3,9],   hasat:[6,7,12],     bakim:['Az sulama olgunlasinca','Gunes sever','Serbest drenaj'] },
  'Sarimsak':    { ekim:[10,11],   hasat:[5,6],        bakim:['Kisluk urun','Az su','Azotlu gubre'] },
  'Cileği':      { ekim:[9,10],    hasat:[4,5,6],      bakim:['Serin sever','Sulama hassas','Mulclama onemli'] },
}

const KATEGORI: Record<string, string[]> = {
  '🥦 Sebze':   ['Domates','Biber','Patlican','Salatalik','Kabak','Fasulye','Marul','Ispanak','Cicek Lahana','Havuc','Patates','Sogan','Sarimsak'],
  '🍎 Meyve':   ['Elma','Armut','Uzum','Zeytin','Cileği'],
  '🌾 Tahil':   ['Bugday','Misir'],
}

export default function EkimTakvimiPage() {
  const [seciliAy, setSeciliAy] = useState(new Date().getMonth())
  const [seciliUrun, setSeciliUrun] = useState<string|null>(null)
  const [gorunum, setGorunum] = useState<'ay'|'urun'>('ay')

  const ayinUrunleri = Object.entries(TAKVIM).filter(([_, v]) =>
    v.ekim.includes(seciliAy + 1) || v.hasat.includes(seciliAy + 1)
  )

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>🗓️ Ekim Takvimi</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Hangi ayda ne ekilir, ne hasat edilir</p>

      {/* Görünüm seçici */}
      <div style={{display:'flex',gap:8,marginBottom:20}}>
        {[{v:'ay',l:'📅 Aya Gore'},{v:'urun',l:'🌱 Urune Gore'}].map(({v,l})=>(
          <button key={v} onClick={()=>setGorunum(v as any)}
            style={{padding:'9px 20px',borderRadius:10,border:'none',cursor:'pointer',fontSize:14,fontWeight:gorunum===v?600:400,background:gorunum===v?'#547136':'#f0f0f0',color:gorunum===v?'white':'#555'}}>
            {l}
          </button>
        ))}
      </div>

      {/* AYA GÖRE GÖRÜNÜM */}
      {gorunum === 'ay' && (
        <div>
          {/* Ay seçici */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:6,marginBottom:20}}>
            {AYLAR.map((ay,i)=>(
              <button key={i} onClick={()=>setSeciliAy(i)}
                style={{padding:'8px 4px',borderRadius:10,border:'1px solid',borderColor:seciliAy===i?'#547136':'#ddd',background:seciliAy===i?'#547136':'white',color:seciliAy===i?'white':'#555',cursor:'pointer',fontSize:12,fontWeight:seciliAy===i?700:400}}>
                {ay}
              </button>
            ))}
          </div>

          <h3 style={{fontSize:18,fontWeight:600,color:'#2f3d22',marginBottom:14}}>{AYLAR[seciliAy]} ayinda</h3>

          {ayinUrunleri.length === 0 ? (
            <div style={{textAlign:'center',padding:40,background:'white',borderRadius:16,border:'1px solid #eee'}}>
              <p style={{color:'#888'}}>Bu ay icin takvim verisi yok.</p>
            </div>
          ) : (
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:14}}>
              {ayinUrunleri.map(([urun, v])=>{
                const ekim = v.ekim.includes(seciliAy+1)
                const hasat = v.hasat.includes(seciliAy+1)
                return (
                  <div key={urun} onClick={()=>setSeciliUrun(urun===seciliUrun?null:urun)}
                    style={{background:'white',borderRadius:14,border:'1px solid',borderColor:seciliUrun===urun?'#547136':'#eee',padding:18,cursor:'pointer',transition:'all 0.15s'}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
                      <h4 style={{margin:0,fontSize:16,fontWeight:600,color:'#2f3d22'}}>{urun}</h4>
                      <div style={{display:'flex',gap:6}}>
                        {ekim && <span style={{background:'#e3f2fd',color:'#1565c0',padding:'3px 10px',borderRadius:20,fontSize:12,fontWeight:500}}>🌱 Ekim</span>}
                        {hasat && <span style={{background:'#e8f5e9',color:'#2e7d32',padding:'3px 10px',borderRadius:20,fontSize:12,fontWeight:500}}>🌾 Hasat</span>}
                      </div>
                    </div>
                    {seciliUrun === urun && (
                      <div style={{marginTop:10,paddingTop:10,borderTop:'1px solid #f0f0f0'}}>
                        <p style={{fontSize:12,color:'#888',margin:'0 0 6px',fontWeight:600,textTransform:'uppercase'}}>Bakim Notlari</p>
                        {v.bakim.map(b=>(
                          <p key={b} style={{fontSize:13,color:'#555',margin:'3px 0',display:'flex',gap:6}}>
                            <span>•</span>{b}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ÜRÜNE GÖRE GÖRÜNÜM */}
      {gorunum === 'urun' && (
        <div>
          {Object.entries(KATEGORI).map(([kat, urunler])=>(
            <div key={kat} style={{marginBottom:24}}>
              <h3 style={{fontSize:16,fontWeight:600,color:'#2f3d22',marginBottom:12}}>{kat}</h3>
              <div style={{display:'flex',flexDirection:'column',gap:6}}>
                {urunler.map(urun=>{
                  const v = TAKVIM[urun]
                  return (
                    <div key={urun} style={{background:'white',borderRadius:12,border:'1px solid #eee',padding:'14px 16px'}}>
                      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:8}}>
                        <h4 style={{margin:0,fontSize:15,fontWeight:600,flex:1}}>{urun}</h4>
                      </div>
                      {/* Ekim ayları çizgisi */}
                      <div style={{marginBottom:6}}>
                        <p style={{fontSize:11,color:'#888',margin:'0 0 4px',fontWeight:600}}>EKİM</p>
                        <div style={{display:'grid',gridTemplateColumns:'repeat(12,1fr)',gap:2}}>
                          {AYLAR.map((ay,i)=>(
                            <div key={i} title={ay} style={{height:14,borderRadius:3,background:v.ekim.includes(i+1)?'#1565c0':'#f0f0f0',position:'relative'}}>
                              {v.ekim.includes(i+1) && <span style={{position:'absolute',bottom:-16,left:'50%',transform:'translateX(-50%)',fontSize:8,color:'#888',whiteSpace:'nowrap'}}>{ay.slice(0,3)}</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div style={{marginTop:20}}>
                        <p style={{fontSize:11,color:'#888',margin:'0 0 4px',fontWeight:600}}>HASAT</p>
                        <div style={{display:'grid',gridTemplateColumns:'repeat(12,1fr)',gap:2}}>
                          {AYLAR.map((ay,i)=>(
                            <div key={i} title={ay} style={{height:14,borderRadius:3,background:v.hasat.includes(i+1)?'#2e7d32':'#f0f0f0'}} />
                          ))}
                        </div>
                      </div>
                      {/* Bakım notları */}
                      <div style={{marginTop:12,display:'flex',flexWrap:'wrap',gap:6}}>
                        {v.bakim.map(b=>(
                          <span key={b} style={{background:'#f8f8f8',color:'#666',padding:'3px 10px',borderRadius:20,fontSize:11}}>💡 {b}</span>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
`)

// ─── 2. HAVA + SULAMA ÖNERİSİ ────────────────────────────────────────────────
yaz('app/api/sulama-oneri/route.ts', `import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat') || process.env.NEXT_PUBLIC_WEATHER_LAT || '37.0'
  const lon = searchParams.get('lon') || process.env.NEXT_PUBLIC_WEATHER_LON || '35.3'

  try {
    const res = await fetch(
      \`https://api.open-meteo.com/v1/forecast?latitude=\${lat}&longitude=\${lon}\` +
      \`&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code\` +
      \`&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,et0_fao_evapotranspiration\` +
      \`&timezone=Europe/Istanbul&forecast_days=7\`
    )
    const d = await res.json()
    const c = d.current
    const daily = d.daily

    // Sulama önerisi hesapla
    let sulama = false
    let neden = ''
    let miktar = ''

    const yagis = c.precipitation || 0
    const nem = c.relative_humidity_2m || 50
    const sicaklik = c.temperature_2m || 20
    const et0 = daily?.et0_fao_evapotranspiration?.[0] || 3

    if (yagis > 5) {
      sulama = false
      neden = 'Bugun yagis var, sulama gerekmiyor.'
      miktar = '0 litre/m²'
    } else if (nem > 80) {
      sulama = false
      neden = 'Hava nemi yuksek, sulama gerekmiyor.'
      miktar = '0 litre/m²'
    } else if (sicaklik > 35) {
      sulama = true
      neden = 'Cok sicak! Sabah erken veya aksam sulayin.'
      miktar = Math.round(et0 * 1.3) + ' litre/m²'
    } else if (et0 > 4) {
      sulama = true
      neden = 'Buharlasman yuksek, sulama onerilir.'
      miktar = Math.round(et0) + ' litre/m²'
    } else {
      sulama = true
      neden = 'Normal sulama yapilabilir.'
      miktar = Math.round(et0 * 0.8) + ' litre/m²'
    }

    // 7 gunluk tahmin
    const tahmin = (daily?.precipitation_sum || []).map((yag: number, i: number) => ({
      tarih: daily.time[i],
      yagis: yag,
      maxSicak: daily.temperature_2m_max[i],
      minSicak: daily.temperature_2m_min[i],
      et0: daily.et0_fao_evapotranspiration[i],
      sulamali: yag < 5,
    }))

    return NextResponse.json({
      anlik: { sicaklik: c.temperature_2m, nem, yagis, ruzgar: c.wind_speed_10m, kod: c.weather_code },
      sulama: { gerekli: sulama, neden, miktar },
      tahmin,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
`)

yaz('app/sulama/page.tsx', `'use client'
import { useEffect, useState } from 'react'

const HAVA_IKON: any = { 0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',61:'🌧️',63:'🌧️',80:'⛈️',95:'⛈️' }
const GUN_TR = ['Paz','Pzt','Sal','Car','Per','Cum','Cmt']

export default function SulamaPage() {
  const [veri, setVeri] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/sulama-oneri')
      .then(r => r.json())
      .then(d => { setVeri(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div style={{padding:40,color:'#666'}}>Hava durumu yükleniyor...</div>
  if (!veri || veri.error) return <div style={{padding:40,color:'#c62828'}}>Hava durumu alinamadi.</div>

  const { anlik, sulama, tahmin } = veri

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>💧 Sulama Rehberi</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Hava durumuna gore otomatik sulama onerisi</p>

      {/* Ana sulama önerisi */}
      <div style={{background:sulama.gerekli?'linear-gradient(135deg,#1565c0,#1976d2)':'linear-gradient(135deg,#2e7d32,#388e3c)',borderRadius:20,padding:28,marginBottom:20,color:'white',display:'flex',alignItems:'center',gap:20}}>
        <span style={{fontSize:60}}>{sulama.gerekli?'💧':'✅'}</span>
        <div>
          <h3 style={{fontSize:24,fontWeight:'bold',margin:'0 0 6px'}}>
            {sulama.gerekli ? 'Sulama Onerilir' : 'Sulama Gerekmez'}
          </h3>
          <p style={{margin:'0 0 6px',opacity:0.9,fontSize:15}}>{sulama.neden}</p>
          {sulama.gerekli && <p style={{margin:0,fontWeight:600,fontSize:14,opacity:0.8}}>Tavsiye edilen miktar: {sulama.miktar}</p>}
        </div>
      </div>

      {/* Anlık hava */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,marginBottom:20}}>
        {[
          {l:'Sicaklik',v:Math.round(anlik.sicaklik)+'°C',i:HAVA_IKON[anlik.kod]||'🌤️'},
          {l:'Nem',v:anlik.nem+'%',i:'💦'},
          {l:'Yagis',v:anlik.yagis+'mm',i:'🌧️'},
          {l:'Ruzgar',v:Math.round(anlik.ruzgar)+' km/h',i:'💨'},
        ].map(k=>(
          <div key={k.l} style={{background:'white',borderRadius:14,border:'1px solid #eee',padding:16,textAlign:'center'}}>
            <p style={{fontSize:28,margin:'0 0 6px'}}>{k.i}</p>
            <p style={{fontSize:18,fontWeight:'bold',margin:'0 0 2px',color:'#333'}}>{k.v}</p>
            <p style={{fontSize:12,color:'#888',margin:0}}>{k.l}</p>
          </div>
        ))}
      </div>

      {/* 7 gunluk tahmin */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
        <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>7 Günlük Sulama Tahmini</h3>
        <div style={{display:'flex',flexDirection:'column',gap:6}}>
          {tahmin.map((g: any, i: number)=>{
            const tarih = new Date(g.tarih + 'T12:00:00')
            const gun = i === 0 ? 'Bugun' : i === 1 ? 'Yarin' : GUN_TR[tarih.getDay()]
            return (
              <div key={i} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',borderRadius:10,background:g.sulamali?'#e3f2fd':'#e8f5e9'}}>
                <span style={{fontSize:20}}>{g.yagis>5?'🌧️':g.maxSicak>35?'🌡️':'☀️'}</span>
                <div style={{flex:1}}>
                  <p style={{margin:0,fontWeight:600,fontSize:14}}>{gun} <span style={{color:'#888',fontWeight:400,fontSize:13}}>— {tarih.toLocaleDateString('tr-TR',{day:'numeric',month:'short'})}</span></p>
                  <p style={{margin:'1px 0 0',fontSize:12,color:'#888'}}>{Math.round(g.minSicak)}° / {Math.round(g.maxSicak)}° · Yagis: {g.yagis.toFixed(1)}mm</p>
                </div>
                <div style={{textAlign:'right'}}>
                  {g.sulamali
                    ? <span style={{background:'#1565c0',color:'white',padding:'4px 12px',borderRadius:20,fontSize:12,fontWeight:500}}>💧 Sulama Yap</span>
                    : <span style={{background:'#2e7d32',color:'white',padding:'4px 12px',borderRadius:20,fontSize:12,fontWeight:500}}>✅ Gerek Yok</span>
                  }
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Sulama ipuçları */}
      <div style={{background:'#fffde7',border:'1px solid #fff9c4',borderRadius:16,padding:20,marginTop:16}}>
        <h3 style={{margin:'0 0 12px',fontSize:16,fontWeight:600,color:'#f57f17'}}>💡 Sulama Ipuclari</h3>
        {[
          'Sabah 6-9 arasi veya aksam 17-19 arasi sulama en verimli zamandır.',
          '35°C üzerinde yaprak sulamaktan kaçinin, güneş yanığı yapabilir.',
          'Toprak 5cm derinine kadar nemli olmalı — parmak testiyle kontrol edin.',
          'Damla sulama, yüzey sulamaya göre %40-60 su tasarrufu sağlar.',
          'Yağmur sonrası en az 2-3 gün sulama yapmayın.',
        ].map(tip=>(
          <p key={tip} style={{fontSize:13,color:'#555',margin:'4px 0',display:'flex',gap:6}}>
            <span style={{color:'#f57f17'}}>•</span>{tip}
          </p>
        ))}
      </div>
    </div>
  )
}
`)

// ─── 3. PAZAR FİYATLARI ──────────────────────────────────────────────────────
yaz('app/pazar/page.tsx', `'use client'
import { useEffect, useState } from 'react'

// Gerçek uygulamada TMO/hal API'si kullanılır
// Şimdilik simüle edilmiş veri + trend
const BASE_FIYATLAR: Record<string, { fiyat: number, birim: string, kategori: string }> = {
  'Domates':      { fiyat: 12.50, birim: 'kg', kategori: 'Sebze' },
  'Biber (sivri)':{ fiyat: 18.00, birim: 'kg', kategori: 'Sebze' },
  'Patlican':     { fiyat: 15.00, birim: 'kg', kategori: 'Sebze' },
  'Salatalik':    { fiyat: 10.00, birim: 'kg', kategori: 'Sebze' },
  'Marul':        { fiyat: 8.00,  birim: 'adet', kategori: 'Sebze' },
  'Kabak':        { fiyat: 9.50,  birim: 'kg', kategori: 'Sebze' },
  'Havuc':        { fiyat: 11.00, birim: 'kg', kategori: 'Sebze' },
  'Patates':      { fiyat: 14.00, birim: 'kg', kategori: 'Sebze' },
  'Sogan':        { fiyat: 16.00, birim: 'kg', kategori: 'Sebze' },
  'Sarimsak':     { fiyat: 80.00, birim: 'kg', kategori: 'Sebze' },
  'Elma':         { fiyat: 22.00, birim: 'kg', kategori: 'Meyve' },
  'Armut':        { fiyat: 25.00, birim: 'kg', kategori: 'Meyve' },
  'Uzum':         { fiyat: 30.00, birim: 'kg', kategori: 'Meyve' },
  'Portakal':     { fiyat: 18.00, birim: 'kg', kategori: 'Meyve' },
  'Limon':        { fiyat: 20.00, birim: 'kg', kategori: 'Meyve' },
  'Cileği':       { fiyat: 45.00, birim: 'kg', kategori: 'Meyve' },
  'Zeytin':       { fiyat: 55.00, birim: 'kg', kategori: 'Meyve' },
  'Bugday':       { fiyat: 9.80,  birim: 'kg', kategori: 'Tahil' },
  'Misir':        { fiyat: 7.50,  birim: 'kg', kategori: 'Tahil' },
  'Ayciçegi':     { fiyat: 18.50, birim: 'kg', kategori: 'Tahil' },
}

export default function PazarPage() {
  const [fiyatlar, setFiyatlar] = useState<any[]>([])
  const [filtre, setFiltre] = useState('Hepsi')
  const [arama, setArama] = useState('')
  const [siralama, setSiralama] = useState<'ad'|'fiyat_asc'|'fiyat_desc'>('ad')

  useEffect(() => {
    // Simülasyon: gerçekçi fiyat dalgalanması
    const list = Object.entries(BASE_FIYATLAR).map(([ad, v]) => {
      const degisim = (Math.random() - 0.5) * 0.15 // ±%7.5
      const fiyat = v.fiyat * (1 + degisim)
      return {
        ad, ...v,
        fiyat: Math.round(fiyat * 100) / 100,
        degisim: Math.round(degisim * 100),
        guncelleme: new Date().toLocaleTimeString('tr-TR', { hour:'2-digit', minute:'2-digit' }),
      }
    })
    setFiyatlar(list)
  }, [])

  const kategoriler = ['Hepsi', 'Sebze', 'Meyve', 'Tahil']

  let liste = fiyatlar.filter(f =>
    (filtre === 'Hepsi' || f.kategori === filtre) &&
    f.ad.toLowerCase().includes(arama.toLowerCase())
  )

  if (siralama === 'fiyat_asc') liste = [...liste].sort((a,b)=>a.fiyat-b.fiyat)
  else if (siralama === 'fiyat_desc') liste = [...liste].sort((a,b)=>b.fiyat-a.fiyat)
  else liste = [...liste].sort((a,b)=>a.ad.localeCompare(b.ad))

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:4,flexWrap:'wrap',gap:10}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>📈 Pazar Fiyatlari</h2>
          <p style={{color:'#888',fontSize:13,margin:'4px 0 0'}}>Simüle edilmiş veri — gerçek uygulamada hal/TMO API bağlanır</p>
        </div>
        <div style={{background:'#fff3e0',border:'1px solid #ffe0b2',borderRadius:10,padding:'8px 14px',fontSize:13,color:'#e65100'}}>
          ℹ️ Referans fiyatlar. Yerel hal fiyatlari farklılık gösterebilir.
        </div>
      </div>

      {/* Filtreler */}
      <div style={{display:'flex',gap:8,marginBottom:14,flexWrap:'wrap'}}>
        {kategoriler.map(k=>(
          <button key={k} onClick={()=>setFiltre(k)}
            style={{padding:'8px 18px',borderRadius:20,border:'none',cursor:'pointer',fontSize:13,fontWeight:filtre===k?600:400,background:filtre===k?'#547136':'#f0f0f0',color:filtre===k?'white':'#555'}}>
            {k}
          </button>
        ))}
        <select value={siralama} onChange={e=>setSiralama(e.target.value as any)}
          style={{padding:'8px 14px',borderRadius:20,border:'1px solid #ddd',fontSize:13,background:'white',marginLeft:'auto',cursor:'pointer',outline:'none'}}>
          <option value="ad">Isme Gore</option>
          <option value="fiyat_asc">En Ucuz</option>
          <option value="fiyat_desc">En Pahali</option>
        </select>
      </div>

      <div style={{marginBottom:14}}>
        <input value={arama} onChange={e=>setArama(e.target.value)} placeholder="🔍 Urun ara..."
          style={{width:'100%',border:'1px solid #ddd',borderRadius:12,padding:'11px 16px',fontSize:14,outline:'none',boxSizing:'border-box'}} />
      </div>

      {/* Fiyat listesi */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',overflow:'hidden'}}>
        <div style={{display:'grid',gridTemplateColumns:'1fr auto auto auto',gap:0,background:'#f9f9f9',padding:'10px 16px',borderBottom:'1px solid #eee'}}>
          {['Urun','Fiyat','Degisim','Guncelleme'].map(h=>(
            <p key={h} style={{margin:0,fontSize:11,fontWeight:700,color:'#888',textTransform:'uppercase',textAlign:h!=='Urun'?'right':'left'}}>{h}</p>
          ))}
        </div>
        {liste.map(f=>(
          <div key={f.ad} style={{display:'grid',gridTemplateColumns:'1fr auto auto auto',gap:0,padding:'12px 16px',borderBottom:'1px solid #f5f5f5',alignItems:'center'}}>
            <div>
              <p style={{margin:0,fontWeight:500,fontSize:14}}>{f.ad}</p>
              <p style={{margin:'2px 0 0',fontSize:11,color:'#888'}}>{f.kategori} · /{f.birim}</p>
            </div>
            <p style={{margin:0,fontWeight:'bold',fontSize:15,textAlign:'right',paddingRight:16}}>₺{f.fiyat.toFixed(2)}</p>
            <div style={{textAlign:'right',paddingRight:16}}>
              <span style={{background:f.degisim>=0?'#e8f5e9':'#ffebee',color:f.degisim>=0?'#2e7d32':'#c62828',padding:'3px 8px',borderRadius:20,fontSize:12,fontWeight:600}}>
                {f.degisim>=0?'+':''}{f.degisim}%
              </span>
            </div>
            <p style={{margin:0,fontSize:11,color:'#888',textAlign:'right'}}>{f.guncelleme}</p>
          </div>
        ))}
      </div>

      {/* Karlılık hesaplayıcı */}
      <KarHesap fiyatlar={fiyatlar} />
    </div>
  )
}

function KarHesap({ fiyatlar }: { fiyatlar: any[] }) {
  const [urun, setUrun] = useState('')
  const [kg, setKg] = useState('')
  const [maliyet, setMaliyet] = useState('')

  const seciliFiyat = fiyatlar.find(f=>f.ad===urun)?.fiyat || 0
  const gelir = seciliFiyat * parseFloat(kg||'0')
  const kar = gelir - parseFloat(maliyet||'0')

  return (
    <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginTop:16}}>
      <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>🧮 Karlilik Hesaplayici</h3>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12,marginBottom:16}}>
        <div>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Urun</label>
          <select value={urun} onChange={e=>setUrun(e.target.value)}
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
            <option value="">Secin</option>
            {fiyatlar.map(f=><option key={f.ad} value={f.ad}>{f.ad}</option>)}
          </select>
        </div>
        <div>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Miktar (kg)</label>
          <input type="number" value={kg} onChange={e=>setKg(e.target.value)} placeholder="1000"
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
        </div>
        <div>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Toplam Maliyet (₺)</label>
          <input type="number" value={maliyet} onChange={e=>setMaliyet(e.target.value)} placeholder="5000"
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
        </div>
      </div>
      {urun && kg && maliyet && (
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12}}>
          {[
            {l:'Tahmini Gelir',v:'₺'+gelir.toLocaleString('tr-TR',{minimumFractionDigits:2}),c:'#1565c0'},
            {l:'Toplam Maliyet',v:'₺'+parseFloat(maliyet).toLocaleString('tr-TR'),c:'#c62828'},
            {l:'Net Kar',v:(kar>=0?'+':'')+'₺'+kar.toLocaleString('tr-TR',{minimumFractionDigits:2}),c:kar>=0?'#2e7d32':'#c62828'},
          ].map(k=>(
            <div key={k.l} style={{background:'#f9f9f9',borderRadius:12,padding:14,textAlign:'center'}}>
              <p style={{fontSize:12,color:'#888',margin:'0 0 4px'}}>{k.l}</p>
              <p style={{fontSize:18,fontWeight:'bold',color:k.c,margin:0}}>{k.v}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
`)

// ─── 4. LAYOUT'LAR ───────────────────────────────────────────────────────────
const layout = `import { Sidebar } from '@/components/layout/Sidebar'
export default function Layout({ children }: { children: React.ReactNode }) {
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
for (const d of ['ekim-takvimi','sulama','pazar']) {
  yaz(`app/${d}/layout.tsx`, layout)
}

// ─── 5. SIDEBAR GÜNCELLENDİ ──────────────────────────────────────────────────
yaz('components/layout/Sidebar.tsx', `'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { grup: 'ANA', items: [
    { href:'/dashboard',     i:'🏠', l:'Genel Bakis' },
  ]},
  { grup: 'BAHCE', items: [
    { href:'/bahce',         i:'🌳', l:'Bahcelerim' },
    { href:'/bitki',         i:'🌱', l:'Bitkiler' },
    { href:'/operasyon',     i:'📋', l:'Operasyonlar' },
    { href:'/takvim',        i:'📅', l:'Takvim' },
    { href:'/qr',            i:'🔲', l:'QR Kodlar' },
  ]},
  { grup: 'TARIM', items: [
    { href:'/ekim-takvimi',  i:'🗓️', l:'Ekim Takvimi' },
    { href:'/sulama',        i:'💧', l:'Sulama Rehberi' },
    { href:'/pazar',         i:'📈', l:'Pazar Fiyatlari' },
  ]},
  { grup: 'FİNANS', items: [
    { href:'/finans',        i:'💰', l:'Finanslar' },
    { href:'/rapor',         i:'📊', l:'Raporlar' },
  ]},
  { grup: 'ARAÇLAR', items: [
    { href:'/ai-danisman',   i:'✨', l:'AI Danisман' },
    { href:'/bildirim',      i:'🔔', l:'Bildirimler' },
  ]},
]

export function Sidebar() {
  const pathname = usePathname()
  const [acik, setAcik] = useState(false)

  const cikis = async () => {
    await createClient().auth.signOut()
    window.location.href = '/auth/login'
  }

  const NavLink = ({ href, i, l }: any) => {
    const aktif = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
    return (
      <Link href={href} onClick={()=>setAcik(false)}
        style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,textDecoration:'none',fontSize:13,fontWeight:aktif?600:400,color:aktif?'white':'#9dbf85',background:aktif?'#547136':'transparent',transition:'all 0.15s'}}>
        <span style={{fontSize:16,flexShrink:0}}>{i}</span>
        <span>{l}</span>
      </Link>
    )
  }

  const SidebarContent = () => (
    <>
      <div style={{padding:'18px 14px 14px',borderBottom:'1px solid #3d5230'}}>
        <p style={{color:'white',fontSize:17,fontWeight:'bold',margin:0}}>🌿 Akilli Bahce</p>
        <p style={{color:'#8aab6e',fontSize:11,margin:'2px 0 0'}}>Tarim Yonetim</p>
      </div>
      <nav style={{flex:1,padding:'10px 8px',overflowY:'auto'}}>
        {NAV.map(({grup,items})=>(
          <div key={grup} style={{marginBottom:12}}>
            <p style={{fontSize:10,fontWeight:700,color:'#6a8a5a',margin:'8px 12px 4px',letterSpacing:1}}>{grup}</p>
            {items.map(item=><NavLink key={item.href} {...item} />)}
          </div>
        ))}
      </nav>
      <div style={{padding:'10px 8px',borderTop:'1px solid #3d5230'}}>
        <Link href="/profil" onClick={()=>setAcik(false)}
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
      <aside style={{width:210,minHeight:'100vh',background:'#2f3d22',display:'flex',flexDirection:'column',flexShrink:0}} className="sb-desktop">
        <SidebarContent />
      </aside>
      <div style={{position:'fixed',top:0,left:0,right:0,zIndex:40,background:'#2f3d22',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 16px'}} className="sb-mobile">
        <span style={{color:'white',fontWeight:'bold',fontSize:16}}>🌿 Akilli Bahce</span>
        <button onClick={()=>setAcik(true)} style={{background:'none',border:'none',color:'white',fontSize:24,cursor:'pointer',padding:0}}>☰</button>
      </div>
      {acik && (
        <div style={{position:'fixed',inset:0,zIndex:50,display:'flex'}}>
          <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.5)'}} onClick={()=>setAcik(false)} />
          <aside style={{position:'relative',width:230,background:'#2f3d22',display:'flex',flexDirection:'column',height:'100%',boxShadow:'4px 0 20px rgba(0,0,0,0.3)'}}>
            <button onClick={()=>setAcik(false)} style={{position:'absolute',top:12,right:12,background:'none',border:'none',color:'white',fontSize:20,cursor:'pointer'}}>✕</button>
            <SidebarContent />
          </aside>
        </div>
      )}
      <style>{\`
        @media(max-width:768px){.sb-desktop{display:none!important}}
        @media(min-width:769px){.sb-mobile{display:none!important}}
      \`}</style>
    </>
  )
}
`)

console.log('\n✅ YENİ ÖZELLİKLER EKLENDI!')
console.log('1. Ekim Takvimi - 20 urun, ay/urun gorunumu, bakim notlari')
console.log('2. Sulama Rehberi - Open-Meteo hava + otomatik sulama onerisi + 7 gunluk tahmin')
console.log('3. Pazar Fiyatlari - Fiyat listesi, trend, karlilik hesaplayici')
console.log('4. Sidebar - Gruplu navigasyon (Bahce/Tarim/Finans/Araclar)')
console.log('\nSimdi:')
console.log('  rmdir /s /q .next')
console.log('  npm run dev')
