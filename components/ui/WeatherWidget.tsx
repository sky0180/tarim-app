'use client'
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
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&wind_speed_unit=kmh&timezone=Europe/Istanbul`)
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
