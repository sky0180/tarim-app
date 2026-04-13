'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function HasatPlanPage() {
  const [bitkiler, setBitkiler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filtre, setFiltre] = useState('yaklasan')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: b } = await supabase.from('bitkiler')
        .select('*,bahceler(ad,alan_m2)')
        .eq('user_id', data.user.id)
        .not('hasat_tarihi', 'is', null)
        .order('hasat_tarihi')
      setBitkiler(b || [])
      setLoading(false)
    })
  }, [])

  const bugun = new Date()
  const bitkiVeri = bitkiler.map(b => {
    const hasat = new Date(b.hasat_tarihi + 'T12:00:00')
    const fark = Math.floor((hasat.getTime() - bugun.getTime()) / (1000*60*60*24))
    return { ...b, fark, gecti: fark < 0, yaklasan: fark >= 0 && fark <= 14 }
  })

  const filtrelendi = filtre === 'yaklasan' ? bitkiVeri.filter(b => b.yaklasan)
    : filtre === 'gecmis' ? bitkiVeri.filter(b => b.gecti)
    : bitkiVeri

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Hasat Planlamasi</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Hasat tarihi yaklasan ve gecen bitkiler</p>

      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:20}}>
        {[
          {l:'Bu Hafta',v:bitkiVeri.filter(b=>b.fark>=0&&b.fark<=7).length,bg:'#e8f5e9',c:'#2e7d32'},
          {l:'14 Gun Icinde',v:bitkiVeri.filter(b=>b.yaklasan).length,bg:'#fff8e1',c:'#f57f17'},
          {l:'Gecmis',v:bitkiVeri.filter(b=>b.gecti).length,bg:'#ffebee',c:'#c62828'},
        ].map(k => (
          <div key={k.l} style={{background:k.bg,borderRadius:14,padding:16,textAlign:'center'}}>
            <p style={{fontSize:32,fontWeight:'bold',color:k.c,margin:'0 0 4px'}}>{k.v}</p>
            <p style={{fontSize:13,color:'#666',margin:0}}>{k.l}</p>
          </div>
        ))}
      </div>

      <div style={{display:'flex',gap:8,marginBottom:16}}>
        {[{v:'yaklasan',l:'14 Gun'},{v:'gecmis',l:'Gecmis'},{v:'hepsi',l:'Hepsi'}].map(({v,l}) => (
          <button key={v} onClick={() => setFiltre(v)}
            style={{padding:'8px 18px',borderRadius:10,border:'none',cursor:'pointer',fontSize:13,background:filtre===v?'#547136':'#f0f0f0',color:filtre===v?'white':'#555',fontWeight:filtre===v?600:400}}>
            {l}
          </button>
        ))}
      </div>

      {filtrelendi.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:40,margin:'0 0 12px'}}>🌾</p>
          <p style={{color:'#888'}}>Bu kategoride bitki yok.</p>
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {filtrelendi.map(b => {
            const acil = b.fark >= 0 && b.fark <= 3
            const yaklasan = b.fark >= 0 && b.fark <= 14
            const gecti = b.fark < 0
            const renk = acil ? '#c62828' : yaklasan ? '#f57f17' : gecti ? '#999' : '#2e7d32'
            const bg = acil ? '#ffebee' : yaklasan ? '#fff8e1' : gecti ? '#f5f5f5' : '#e8f5e9'
            return (
              <div key={b.id} style={{background:'white',borderRadius:14,border:'2px solid',borderColor:acil?'#ffcdd2':yaklasan?'#ffe0b2':'#eee',padding:16,display:'flex',alignItems:'center',gap:14}}>
                <div style={{width:52,height:52,background:bg,borderRadius:14,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                  <p style={{fontWeight:'bold',fontSize:gecti?14:20,color:renk,margin:0,lineHeight:1}}>{gecti ? 'GEC' : Math.abs(b.fark)}</p>
                  {!gecti && <p style={{fontSize:9,color:renk,margin:0}}>GUN</p>}
                </div>
                <div style={{flex:1}}>
                  <p style={{margin:'0 0 3px',fontWeight:700,fontSize:15,color:'#2f3d22'}}>{b.ad}</p>
                  <p style={{margin:0,fontSize:13,color:'#888'}}>
                    {b.tur ? b.tur + ' · ' : ''}{b.bahceler?.ad}
                  </p>
                  <p style={{margin:'4px 0 0',fontSize:12,color:renk,fontWeight:600}}>
                    {acil ? 'HEMEN HASAT ET!' : gecti ? Math.abs(b.fark)+' gun gecikti' : b.fark+' gun sonra hasat'}
                  </p>
                </div>
                <div style={{textAlign:'right'}}>
                  <p style={{margin:0,fontSize:13,color:'#888'}}>Hasat Tarihi</p>
                  <p style={{margin:'2px 0 0',fontWeight:600,fontSize:14,color:'#2f3d22'}}>
                    {new Date(b.hasat_tarihi+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short'})}
                  </p>
                  {b.durum === 'hasad_edildi' && (
                    <span style={{background:'#e8f5e9',color:'#2e7d32',fontSize:11,padding:'2px 8px',borderRadius:10,fontWeight:600}}>Tamamlandi</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:16,padding:20,marginTop:16}}>
        <h3 style={{margin:'0 0 10px',fontSize:15,fontWeight:600,color:'#166534'}}>Hasat Ipuclari</h3>
        {[
          'Hasadi sabah erken saatlerde yapin - urunler daha taze olur.',
          'Domates: Hafif bas geldiginde hasat edin, olgunlasmayi bekleyin.',
          'Biber: Yesilken veya kizarininca hasat edilebilir.',
          'Elma: Kolayca kopuyorsa hasat zamani gelmistir.',
          'Bugday: Sap sararinca ve taneler sertlesince hasat edin.',
        ].map((tip, i) => (
          <p key={i} style={{fontSize:13,color:'#555',margin:'4px 0'}}>• {tip}</p>
        ))}
      </div>
    </div>
  )
}
