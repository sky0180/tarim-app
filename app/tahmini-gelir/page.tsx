'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const VERIM_TABLOSU: Record<string, { minKg: number; maxKg: number; birim: string }> = {
  'Domates':   { minKg:4000, maxKg:8000,  birim:'dekar' },
  'Biber':     { minKg:2000, maxKg:5000,  birim:'dekar' },
  'Patlican':  { minKg:3000, maxKg:6000,  birim:'dekar' },
  'Salatalik': { minKg:5000, maxKg:10000, birim:'dekar' },
  'Kabak':     { minKg:3000, maxKg:7000,  birim:'dekar' },
  'Elma':      { minKg:2000, maxKg:5000,  birim:'dekar' },
  'Bugday':    { minKg:300,  maxKg:600,   birim:'dekar' },
  'Misir':     { minKg:800,  maxKg:1500,  birim:'dekar' },
}

export default function TahminiGelirPage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [pazar, setPazar] = useState<Record<string,number>>({})
  const [loading, setLoading] = useState(true)
  const [ozelFiyat, setOzelFiyat] = useState<Record<string,string>>({})

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: b } = await supabase.from('bahceler').select('*').eq('user_id', data.user.id)
      setBahceler(b || [])

      // Referans fiyatlar
      setPazar({ Domates:12.5, Biber:18, Patlican:15, Salatalik:10, Kabak:9.5, Elma:22, Bugday:9.8, Misir:7.5 })
      setLoading(false)
    })
  }, [])

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  const bahcelerVeri = bahceler.map(b => {
    const urun = b.urun_tipi || 'Genel'
    const verim = VERIM_TABLOSU[urun]
    const alan = (b.alan_m2 || 1000) / 1000 // dekar
    const fiyat = parseFloat(ozelFiyat[b.id] || '') || pazar[urun] || 10

    if (!verim) return { ...b, urun, alan, fiyat, minGelir:0, maxGelir:0, ortaGelir:0 }

    const minGelir = Math.round(verim.minKg * alan * fiyat)
    const maxGelir = Math.round(verim.maxKg * alan * fiyat)
    const ortaGelir = Math.round((minGelir + maxGelir) / 2)

    return { ...b, urun, alan, fiyat, minGelir, maxGelir, ortaGelir, minKg: Math.round(verim.minKg*alan), maxKg: Math.round(verim.maxKg*alan) }
  })

  const toplamMin = bahcelerVeri.reduce((s,b) => s+b.minGelir, 0)
  const toplamMax = bahcelerVeri.reduce((s,b) => s+b.maxGelir, 0)

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Tahmini Hasat Geliri</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Verim tablolarına gore tahmini gelir hesabi</p>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginBottom:20}}>
        <div style={{background:'#e8f5e9',borderRadius:14,padding:18}}>
          <p style={{fontSize:13,color:'#2e7d32',margin:'0 0 4px'}}>En Kotu Senaryo</p>
          <p style={{fontSize:24,fontWeight:'bold',color:'#2e7d32',margin:0}}>₺{toplamMin.toLocaleString('tr-TR')}</p>
        </div>
        <div style={{background:'#e3f2fd',borderRadius:14,padding:18}}>
          <p style={{fontSize:13,color:'#1565c0',margin:'0 0 4px'}}>En Iyi Senaryo</p>
          <p style={{fontSize:24,fontWeight:'bold',color:'#1565c0',margin:0}}>₺{toplamMax.toLocaleString('tr-TR')}</p>
        </div>
      </div>

      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        {bahcelerVeri.map(b => (
          <div key={b.id} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:14}}>
              <div>
                <h3 style={{margin:'0 0 4px',fontSize:16,fontWeight:700}}>{b.ad}</h3>
                <p style={{margin:0,fontSize:13,color:'#888'}}>{b.urun} · {b.alan.toFixed(1)} dekar</p>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{display:'flex',alignItems:'center',gap:8}}>
                  <label style={{fontSize:12,color:'#888'}}>Fiyat (₺/kg):</label>
                  <input type="number" value={ozelFiyat[b.id] || b.fiyat} step="0.5"
                    onChange={e => setOzelFiyat(prev => ({...prev,[b.id]:e.target.value}))}
                    style={{width:70,border:'1px solid #ddd',borderRadius:8,padding:'5px 8px',fontSize:13,outline:'none',textAlign:'right'}} />
                </div>
              </div>
            </div>

            {b.minGelir > 0 ? (
              <div>
                <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginBottom:12}}>
                  {[
                    {l:'Min Gelir',v:'₺'+b.minGelir.toLocaleString('tr-TR'),c:'#888'},
                    {l:'Tahmini Gelir',v:'₺'+b.ortaGelir.toLocaleString('tr-TR'),c:'#2f3d22',bold:true},
                    {l:'Max Gelir',v:'₺'+b.maxGelir.toLocaleString('tr-TR'),c:'#2e7d32'},
                  ].map(k => (
                    <div key={k.l} style={{background:'#f8f9fa',borderRadius:10,padding:12,textAlign:'center'}}>
                      <p style={{fontSize:14,fontWeight:k.bold?800:600,color:k.c,margin:'0 0 2px'}}>{k.v}</p>
                      <p style={{fontSize:11,color:'#aaa',margin:0}}>{k.l}</p>
                    </div>
                  ))}
                </div>
                <p style={{fontSize:12,color:'#888',margin:0}}>
                  Tahmini verim: {b.minKg.toLocaleString('tr-TR')} - {b.maxKg.toLocaleString('tr-TR')} kg
                </p>
              </div>
            ) : (
              <p style={{color:'#aaa',fontSize:14}}>Bu urun icin verim tablosu yok.</p>
            )}
          </div>
        ))}
      </div>

      <div style={{background:'#fff3e0',border:'1px solid #ffe0b2',borderRadius:14,padding:16,marginTop:16}}>
        <p style={{fontSize:13,color:'#e65100',margin:0}}>
          Bu hesaplamalar referans verim tablolarına dayanmaktadir. Gercek verim; iklim, sulama, gübreleme ve cesit kalitesine gore farklilik gosterir.
        </p>
      </div>
    </div>
  )
}
