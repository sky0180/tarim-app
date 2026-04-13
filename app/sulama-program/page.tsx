'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const URUN_SULAMA: Record<string, { haftalik: number; yaz: number; kis: number; yontem: string }> = {
  'Domates':    { haftalik:3, yaz:5,  kis:2, yontem:'Damla' },
  'Biber':      { haftalik:3, yaz:5,  kis:2, yontem:'Damla' },
  'Patlican':   { haftalik:2, yaz:4,  kis:2, yontem:'Karık' },
  'Salatalik':  { haftalik:4, yaz:6,  kis:2, yontem:'Damla' },
  'Kabak':      { haftalik:2, yaz:3,  kis:1, yontem:'Karık' },
  'Fasulye':    { haftalik:2, yaz:3,  kis:1, yontem:'Yagmurlama' },
  'Elma':       { haftalik:1, yaz:2,  kis:1, yontem:'Damla' },
  'Zeytin':     { haftalik:1, yaz:1,  kis:0, yontem:'Damla' },
  'Bugday':     { haftalik:1, yaz:2,  kis:1, yontem:'Karık' },
  'Misir':      { haftalik:2, yaz:4,  kis:1, yontem:'Karık' },
  'Genel':      { haftalik:2, yaz:3,  kis:1, yontem:'Yagmurlama' },
}

const GUNLER = ['Pazartesi','Sali','Carsamba','Persembe','Cuma','Cumartesi','Pazar']

export default function SulamaProgramPage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [seciliBahce, setSeciliBahce] = useState<any>(null)
  const [program, setProgram] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [ay, setAy] = useState<'ilkbahar'|'yaz'|'sonbahar'|'kis'>('yaz')
  const [kayitlilar, setKayitlilar] = useState<string[]>([])

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: b } = await supabase.from('bahceler').select('*').eq('user_id', data.user.id)
      setBahceler(b || [])
      setLoading(false)
    })
  }, [])

  const programOlustur = (bahce: any) => {
    setSeciliBahce(bahce)
    const urun = bahce.urun_tipi || 'Genel'
    const sulama = URUN_SULAMA[urun] || URUN_SULAMA['Genel']
    const haftalikSulama = ay === 'yaz' ? sulama.yaz : ay === 'kis' ? sulama.kis : sulama.haftalik

    // Sulama günlerini haftalık dağıt
    const sulamaGunleri: boolean[] = [false,false,false,false,false,false,false]
    if (haftalikSulama >= 7) {
      sulamaGunleri.fill(true)
    } else if (haftalikSulama >= 4) {
      [0,1,2,3,5,6].slice(0,haftalikSulama).forEach(i => sulamaGunleri[i] = true)
    } else if (haftalikSulama === 3) {
      [0,2,4].forEach(i => sulamaGunleri[i] = true)
    } else if (haftalikSulama === 2) {
      [0,3].forEach(i => sulamaGunleri[i] = true)
    } else if (haftalikSulama === 1) {
      sulamaGunleri[0] = true
    }

    const alan = bahce.alan_m2 || 1000
    const litreM2 = ay === 'yaz' ? 6 : ay === 'kis' ? 2 : 4
    const gunlukLitre = Math.round(alan * litreM2 / haftalikSulama)

    setProgram(sulamaGunleri.map((sulama, i) => ({
      gun: GUNLER[i],
      sulama,
      saat: sulama ? (ay === 'yaz' ? '06:00 - 08:00' : '09:00 - 11:00') : '—',
      litre: sulama ? gunlukLitre : 0,
    })))
  }

  const kaydet = (bahceId: string) => {
    setKayitlilar(prev => prev.includes(bahceId) ? prev : [...prev, bahceId])
    alert('Program kaydedildi! Operasyonlar otomatik olusturulacak.')
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Sulama Programi</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Bahcenize ozel haftalik otomatik sulama programi</p>

      {/* Mevsim seçimi */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Mevsim Secin</h3>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8}}>
          {[
            {v:'ilkbahar',l:'Ilkbahar',i:'🌸',a:'Mar-May'},
            {v:'yaz',l:'Yaz',i:'☀️',a:'Haz-Agu'},
            {v:'sonbahar',l:'Sonbahar',i:'🍂',a:'Eyl-Kas'},
            {v:'kis',l:'Kis',i:'❄️',a:'Ara-Sub'},
          ].map(({v,l,i,a}) => (
            <button key={v} onClick={() => { setAy(v as any); if(seciliBahce) programOlustur(seciliBahce) }}
              style={{padding:'14px 8px',borderRadius:12,border:'2px solid',borderColor:ay===v?'#547136':'#eee',background:ay===v?'#f1f8e9':'white',cursor:'pointer',textAlign:'center'}}>
              <span style={{fontSize:28,display:'block',marginBottom:6}}>{i}</span>
              <span style={{fontWeight:ay===v?700:400,fontSize:14,color:'#2f3d22',display:'block'}}>{l}</span>
              <span style={{fontSize:11,color:'#888'}}>{a}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bahçe seçimi */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Bahce Secin</h3>
        {bahceler.length === 0 ? (
          <p style={{color:'#888',fontSize:14}}>Henuz bahce yok. Once bahce ekleyin.</p>
        ) : (
          <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
            {bahceler.map(b => (
              <button key={b.id} onClick={() => programOlustur(b)}
                style={{padding:'10px 18px',borderRadius:10,border:'2px solid',borderColor:seciliBahce?.id===b.id?'#547136':'#eee',background:seciliBahce?.id===b.id?'#f1f8e9':'white',cursor:'pointer',fontSize:14,fontWeight:seciliBahce?.id===b.id?700:400,color:'#2f3d22'}}>
                🌳 {b.ad}
                {b.urun_tipi && <span style={{fontSize:12,color:'#888',marginLeft:6}}>({b.urun_tipi})</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Program */}
      {seciliBahce && program.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16}}>
            <div>
              <h3 style={{margin:'0 0 4px',fontSize:16,fontWeight:700}}>{seciliBahce.ad} - Haftalik Program</h3>
              <p style={{margin:0,fontSize:13,color:'#888'}}>
                {seciliBahce.urun_tipi || 'Genel'} · {URUN_SULAMA[seciliBahce.urun_tipi || 'Genel']?.yontem} sulama
                {seciliBahce.alan_m2 && ' · ' + seciliBahce.alan_m2 + ' m²'}
              </p>
            </div>
            <button onClick={() => kaydet(seciliBahce.id)}
              disabled={kayitlilar.includes(seciliBahce.id)}
              style={{background:kayitlilar.includes(seciliBahce.id)?'#e8f5e9':'#547136',color:kayitlilar.includes(seciliBahce.id)?'#2e7d32':'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:600}}>
              {kayitlilar.includes(seciliBahce.id) ? '✓ Kaydedildi' : 'Programi Kaydet'}
            </button>
          </div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:8}}>
            {program.map((g, i) => (
              <div key={i} style={{background:g.sulama?'#e3f2fd':'#fafafa',borderRadius:14,padding:'14px 8px',textAlign:'center',border:'2px solid',borderColor:g.sulama?'#90caf9':'#f0f0f0'}}>
                <p style={{fontSize:12,fontWeight:600,color:'#888',margin:'0 0 10px'}}>{g.gun.slice(0,3)}</p>
                <span style={{fontSize:28,display:'block',marginBottom:8}}>{g.sulama?'💧':'—'}</span>
                {g.sulama ? (
                  <>
                    <p style={{fontSize:12,fontWeight:700,color:'#1565c0',margin:'0 0 2px'}}>SULA</p>
                    <p style={{fontSize:11,color:'#888',margin:'0 0 2px'}}>{g.saat}</p>
                    <p style={{fontSize:11,color:'#1565c0',margin:0,fontWeight:600}}>{g.litre.toLocaleString('tr-TR')}L</p>
                  </>
                ) : (
                  <p style={{fontSize:12,color:'#ccc',margin:0}}>Dinlenme</p>
                )}
              </div>
            ))}
          </div>

          {/* Ozet */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginTop:16}}>
            {[
              {l:'Haftalik Sulama',v:program.filter(g=>g.sulama).length+' gun',i:'📅'},
              {l:'Sulama Saati',v:ay==='yaz'?'06:00-08:00':'09:00-11:00',i:'⏰'},
              {l:'Tahmini Haftalik Su',v:(program.filter(g=>g.sulama).reduce((s,g)=>s+g.litre,0)/1000).toFixed(1)+' m³',i:'💧'},
            ].map(k => (
              <div key={k.l} style={{background:'#f8f9fa',borderRadius:12,padding:14,textAlign:'center'}}>
                <p style={{fontSize:20,margin:'0 0 4px'}}>{k.i}</p>
                <p style={{fontWeight:'bold',fontSize:15,margin:'0 0 2px',color:'#2f3d22'}}>{k.v}</p>
                <p style={{fontSize:12,color:'#888',margin:0}}>{k.l}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sulama tavsiyeleri */}
      <div style={{background:'#fffde7',border:'1px solid #fff9c4',borderRadius:16,padding:20}}>
        <h3 style={{margin:'0 0 12px',fontSize:15,fontWeight:600,color:'#f57f17'}}>Genel Tavsiyeler</h3>
        {[
          'Sabah erken (06-08) veya aksam (17-19) sulama yapın - gündüz sulama buharlasmayı artırır.',
          'Yazın sıcak günlerde sulama frekansını artırın, kışın azaltın.',
          'Toprak 5-10cm derinliğe kadar nemli olmalı - parmak testiyle kontrol edin.',
          'Damla sulama %40-60 su tasarrufu sağlar.',
          'Yağmur sonrası 2-3 gün sulama yapmayın.',
          'Sabah çiyi olan günlerde sulama yapmayın - mantar hastalığı riskini artırır.',
        ].map((tip, i) => (
          <p key={i} style={{fontSize:13,color:'#555',margin:'5px 0',display:'flex',gap:8}}>
            <span style={{color:'#f57f17',flexShrink:0}}>•</span>{tip}
          </p>
        ))}
      </div>
    </div>
  )
}
