'use client'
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
