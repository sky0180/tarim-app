'use client'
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
