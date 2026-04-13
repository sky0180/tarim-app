'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const AYLAR = ['Oca','Sub','Mar','Nis','May','Haz','Tem','Agu','Eyl','Eki','Kas','Ara']

export default function YillikPage() {
  const [veri, setVeri] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [secilenYillar, setSecilenYillar] = useState<number[]>([])

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const uid = data.user.id
      const [h, g, b] = await Promise.all([
        supabase.from('harcamalar').select('miktar,tarih').eq('user_id', uid),
        supabase.from('gelirler').select('gelir,miktar_kg,tarih').eq('user_id', uid),
        supabase.from('bitkiler').select('created_at,durum').eq('user_id', uid),
      ])

      const harcamalar = h.data || []
      const gelirler = g.data || []
      const bitkiler = b.data || []

      // Yılları bul
      const yillar = new Set<number>()
      ;[...harcamalar, ...gelirler].forEach((item: any) => {
        if (item.tarih) yillar.add(new Date(item.tarih).getFullYear())
      })
      const yilListesi = Array.from(yillar).sort((a,b) => b-a)
      setSecilenYillar(yilListesi.slice(0,2))

      // Yıllık veri hesapla
      const yillikVeri: Record<number, any> = {}
      yilListesi.forEach(yil => {
        const yilH = harcamalar.filter((h: any) => h.tarih && new Date(h.tarih).getFullYear() === yil)
        const yilG = gelirler.filter((g: any) => g.tarih && new Date(g.tarih).getFullYear() === yil)
        const aylikH = AYLAR.map((_, i) => yilH.filter((h: any) => new Date(h.tarih).getMonth() === i).reduce((s,h: any) => s + Number(h.miktar), 0))
        const aylikG = AYLAR.map((_, i) => yilG.filter((g: any) => new Date(g.tarih).getMonth() === i).reduce((s,g: any) => s + Number(g.gelir), 0))
        yillikVeri[yil] = {
          toplamH: yilH.reduce((s,h: any) => s + Number(h.miktar), 0),
          toplamG: yilG.reduce((s,g: any) => s + Number(g.gelir), 0),
          toplamKg: yilG.reduce((s,g: any) => s + (Number(g.miktar_kg)||0), 0),
          aylikH, aylikG,
        }
      })

      setVeri({ yillar: yilListesi, yillikVeri })
      setLoading(false)
    })
  }, [])

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  const RENKLER = ['#547136','#e65100','#1565c0','#6a1b9a']

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Yillik Karsilastirma</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Yillara gore gelir, gider ve verim analizi</p>

      {!veri || veri.yillar.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:48,margin:'0 0 12px'}}>📅</p>
          <p style={{color:'#888'}}>Karsilastirmak icin en az 1 yillik veri gerekli.</p>
        </div>
      ) : (
        <div>
          {/* Özet karşılaştırma */}
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
            <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Yillik Ozet</h3>
            <table style={{width:'100%',borderCollapse:'collapse',fontSize:14}}>
              <thead><tr style={{background:'#f9f9f9'}}>
                <th style={{textAlign:'left',padding:'10px 14px',fontSize:12,color:'#888',fontWeight:700}}>Metrik</th>
                {veri.yillar.map((y: number, i: number) => (
                  <th key={y} style={{textAlign:'right',padding:'10px 14px',fontSize:12,color:RENKLER[i],fontWeight:700}}>{y}</th>
                ))}
                {veri.yillar.length >= 2 && <th style={{textAlign:'right',padding:'10px 14px',fontSize:12,color:'#888',fontWeight:700}}>Degisim</th>}
              </tr></thead>
              <tbody>
                {[
                  {l:'Gelir',k:'toplamG',birim:'₺'},
                  {l:'Gider',k:'toplamH',birim:'₺'},
                  {l:'Kar/Zarar',k:null,birim:'₺'},
                  {l:'Toplam Hasat',k:'toplamKg',birim:'kg'},
                ].map(({l,k,birim}) => (
                  <tr key={l} style={{borderTop:'1px solid #f0f0f0'}}>
                    <td style={{padding:'10px 14px',fontWeight:500}}>{l}</td>
                    {veri.yillar.map((y: number, i: number) => {
                      const v = veri.yillikVeri[y]
                      const val = k ? v[k] : v.toplamG - v.toplamH
                      return (
                        <td key={y} style={{padding:'10px 14px',textAlign:'right',fontWeight:600,color:val>=0?'#2e7d32':'#c62828'}}>
                          {val < 0 ? '-' : ''}{birim}{Math.abs(Math.round(val)).toLocaleString('tr-TR')}
                        </td>
                      )
                    })}
                    {veri.yillar.length >= 2 && (() => {
                      const v1 = veri.yillikVeri[veri.yillar[0]]
                      const v2 = veri.yillikVeri[veri.yillar[1]]
                      const val1 = k ? v1[k] : v1.toplamG - v1.toplamH
                      const val2 = k ? v2[k] : v2.toplamG - v2.toplamH
                      const degisim = val2 !== 0 ? Math.round((val1-val2)/Math.abs(val2)*100) : 0
                      return (
                        <td style={{padding:'10px 14px',textAlign:'right'}}>
                          <span style={{background:degisim>=0?'#e8f5e9':'#ffebee',color:degisim>=0?'#2e7d32':'#c62828',padding:'3px 10px',borderRadius:20,fontSize:12,fontWeight:600}}>
                            {degisim>=0?'+':''}{degisim}%
                          </span>
                        </td>
                      )
                    })()}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Aylık grafik */}
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Aylik Gelir Karsilastirmasi</h3>
            <div style={{display:'flex',gap:16,marginBottom:12}}>
              {veri.yillar.slice(0,3).map((y: number, i: number) => (
                <div key={y} style={{display:'flex',alignItems:'center',gap:6,fontSize:13}}>
                  <div style={{width:12,height:12,background:RENKLER[i],borderRadius:2}} />
                  <span>{y}</span>
                </div>
              ))}
            </div>
            <div style={{display:'flex',gap:4,alignItems:'flex-end',height:160}}>
              {AYLAR.map((ay, i) => {
                const maxVal = Math.max(...veri.yillar.flatMap((y: number) => [veri.yillikVeri[y].aylikG[i], veri.yillikVeri[y].aylikH[i]]), 1)
                return (
                  <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:2}}>
                    <div style={{width:'100%',display:'flex',gap:2,alignItems:'flex-end',height:140}}>
                      {veri.yillar.slice(0,3).map((y: number, j: number) => {
                        const val = veri.yillikVeri[y].aylikG[i]
                        return (
                          <div key={y} title={y+': ₺'+val.toLocaleString('tr-TR')}
                            style={{flex:1,background:RENKLER[j],borderRadius:'3px 3px 0 0',height:Math.max(val/maxVal*140,val>0?3:0),opacity:0.85}} />
                        )
                      })}
                    </div>
                    <p style={{fontSize:9,color:'#888',margin:0}}>{ay}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
