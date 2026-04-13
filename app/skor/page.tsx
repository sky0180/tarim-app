'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function SkorPage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [skorlar, setSkorlar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const uid = data.user.id
      const [b, bi, op, gel] = await Promise.all([
        supabase.from('bahceler').select('*').eq('user_id', uid),
        supabase.from('bitkiler').select('*').eq('user_id', uid),
        supabase.from('operasyonlar').select('*').eq('user_id', uid),
        supabase.from('gelirler').select('*').eq('user_id', uid),
      ])

      const bahce = b.data || []
      const bitki = bi.data || []
      const oper = op.data || []
      const gelir = gel.data || []

      const hesaplaSkor = (b: any) => {
        let skor = 0
        const bBitkiler = bitki.filter(bi => bi.bahce_id === b.id)
        const bOper = oper.filter(o => o.bahce_id === b.id)
        const bGelir = gelir.filter(g => g.bahce_id === b.id)

        // Bitki saglik skoru (40 puan)
        if (bBitkiler.length > 0) {
          const saglikli = bBitkiler.filter(bi => bi.durum === 'saglikli').length
          skor += Math.round((saglikli / bBitkiler.length) * 40)
        }

        // Operasyon skoru (30 puan)
        if (bOper.length > 0) {
          const tamamlanan = bOper.filter(o => o.tamamlandi).length
          skor += Math.round((tamamlanan / bOper.length) * 30)
        }

        // Veri tamligi skoru (20 puan)
        if (b.alan_m2) skor += 5
        if (b.urun_tipi) skor += 5
        if (bBitkiler.some(bi => bi.foto_url)) skor += 5
        if (bBitkiler.some(bi => bi.ekim_tarihi)) skor += 5

        // Gelir skoru (10 puan)
        if (bGelir.length > 0) skor += 10

        return {
          ...b,
          skor,
          bBitkiler: bBitkiler.length,
          saglikliOran: bBitkiler.length > 0 ? Math.round(bBitkiler.filter(bi => bi.durum==='saglikli').length/bBitkiler.length*100) : 0,
          tamamlanmaOran: bOper.length > 0 ? Math.round(bOper.filter(o=>o.tamamlandi).length/bOper.length*100) : 0,
          gelirSayisi: bGelir.length,
        }
      }

      const skorlanmis = bahce.map(hesaplaSkor).sort((a,b) => b.skor - a.skor)
      setBahceler(bahce)
      setSkorlar(skorlanmis)
      setLoading(false)
    })
  }, [])

  const skorRenk = (s: number) => s >= 80 ? '#2e7d32' : s >= 60 ? '#f57f17' : s >= 40 ? '#e65100' : '#c62828'
  const skorEtiket = (s: number) => s >= 80 ? 'Mukemmel' : s >= 60 ? 'Iyi' : s >= 40 ? 'Orta' : 'Gelistirilmeli'

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Verimlilik Skoru</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Her bahcenizin performans puani</p>

      {skorlar.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:48,margin:'0 0 12px'}}>📊</p>
          <p style={{color:'#888'}}>Henuz bahce yok.</p>
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          {skorlar.map((b, i) => (
            <div key={b.id} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:22}}>
              <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:16}}>
                <div style={{width:60,height:60,borderRadius:'50%',background:skorRenk(b.skor)+'20',border:'3px solid '+skorRenk(b.skor),display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                  <p style={{fontWeight:900,fontSize:18,color:skorRenk(b.skor),margin:0,lineHeight:1}}>{b.skor}</p>
                  <p style={{fontSize:9,color:skorRenk(b.skor),margin:0}}>/100</p>
                </div>
                <div style={{flex:1}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4}}>
                    <p style={{margin:0,fontWeight:700,fontSize:17,color:'#2f3d22'}}>#{i+1} {b.ad}</p>
                    <span style={{background:skorRenk(b.skor)+'20',color:skorRenk(b.skor),fontSize:12,padding:'3px 10px',borderRadius:20,fontWeight:700}}>{skorEtiket(b.skor)}</span>
                  </div>
                  {b.urun_tipi && <p style={{margin:0,fontSize:13,color:'#888'}}>{b.urun_tipi}</p>}
                </div>
              </div>

              <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10,marginBottom:14}}>
                {[
                  {l:'Saglikli Bitki',v:b.saglikliOran+'%',c:b.saglikliOran>=80?'#2e7d32':'#f57f17'},
                  {l:'Operasyon',v:b.tamamlanmaOran+'%',c:b.tamamlanmaOran>=70?'#2e7d32':'#f57f17'},
                  {l:'Bitki Sayisi',v:b.bBitkiler,c:'#1565c0'},
                  {l:'Gelir Kaydi',v:b.gelirSayisi,c:'#2e7d32'},
                ].map(k => (
                  <div key={k.l} style={{background:'#f8f9fa',borderRadius:10,padding:12,textAlign:'center'}}>
                    <p style={{fontSize:18,fontWeight:'bold',color:k.c,margin:'0 0 2px'}}>{k.v}</p>
                    <p style={{fontSize:11,color:'#888',margin:0}}>{k.l}</p>
                  </div>
                ))}
              </div>

              <div style={{height:8,background:'#f0f0f0',borderRadius:4,overflow:'hidden'}}>
                <div style={{height:'100%',width:b.skor+'%',background:skorRenk(b.skor),borderRadius:4,transition:'width 0.5s'}} />
              </div>

              {b.skor < 80 && (
                <div style={{background:'#fff8e1',borderRadius:10,padding:12,marginTop:12}}>
                  <p style={{fontSize:13,color:'#f57f17',margin:0,fontWeight:500}}>
                    Iyilestirme: {b.saglikliOran < 80 ? 'Hasta bitkileri tedavi edin. ' : ''}{b.tamamlanmaOran < 70 ? 'Bekleyen operasyonlari tamamlayin. ' : ''}{b.gelirSayisi === 0 ? 'Gelir kaydi ekleyin.' : ''}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginTop:16}}>
        <h3 style={{margin:'0 0 12px',fontSize:16,fontWeight:600}}>Skor Nasil Hesaplaniyor?</h3>
        {[
          {l:'Bitki Saglik Orani',p:40,a:'Saglikli bitkilerin toplama orani'},
          {l:'Operasyon Tamamlama',p:30,a:'Tamamlanan operasyonlarin orani'},
          {l:'Veri Tamligi',p:20,a:'Alan, urun, fotograf, tarih bilgileri'},
          {l:'Gelir Kaydi',p:10,a:'Hasat ve gelir kaydi mevcut mu?'},
        ].map(({l,p,a}) => (
          <div key={l} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
            <div style={{width:36,height:36,background:'#e8f5e9',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:'bold',color:'#2e7d32',fontSize:14,flexShrink:0}}>{p}</div>
            <div>
              <p style={{margin:0,fontWeight:500,fontSize:14}}>{l}</p>
              <p style={{margin:'1px 0 0',fontSize:12,color:'#888'}}>{a}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
