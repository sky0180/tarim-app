'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

const NPK_IHTIYAC: Record<string, { N: number; P: number; K: number; aciklama: string }> = {
  'Domates':    { N:180, P:80,  K:220, aciklama:'Meyve tutum doneminde K artirin' },
  'Biber':      { N:160, P:70,  K:200, aciklama:'Cicelenme doneminde P onemli' },
  'Patlican':   { N:150, P:60,  K:180, aciklama:'Azot buyumeyi hizlandirir' },
  'Salatalik':  { N:170, P:65,  K:210, aciklama:'Su stresinde K artirin' },
  'Elma':       { N:80,  P:40,  K:120, aciklama:'Yillik gubre programi onemli' },
  'Uzum':       { N:60,  P:30,  K:100, aciklama:'Hasat oncesi K azaltin' },
  'Zeytin':     { N:50,  P:25,  K:80,  aciklama:'2 yilda bir gubre yeterli' },
  'Bugday':     { N:120, P:60,  K:80,  aciklama:'Kardesenme doneminde N kritik' },
  'Misir':      { N:200, P:80,  K:160, aciklama:'Erkenci N uygulamasi verim arttirir' },
  'Genel':      { N:100, P:50,  K:120, aciklama:'Standart NPK programi' },
}

const GUBRE_LISTESI = [
  { ad:'Ure (Azot)', NPK:'46-0-0', tip:'N', renk:'#e3f2fd' },
  { ad:'DAP', NPK:'18-46-0', tip:'NP', renk:'#f3e5f5' },
  { ad:'TSP (Superfosfor)', NPK:'0-46-0', tip:'P', renk:'#fce4ec' },
  { ad:'Potasyum Klorur', NPK:'0-0-60', tip:'K', renk:'#fff8e1' },
  { ad:'20-20-0', NPK:'20-20-0', tip:'NP', renk:'#e8f5e9' },
  { ad:'15-15-15', NPK:'15-15-15', tip:'NPK', renk:'#e0f7fa' },
  { ad:'Organik Kompost', NPK:'1-0.5-1', tip:'NPK', renk:'#f1f8e9' },
]

export default function GubrePage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [form, setForm] = useState({ urun:'Domates', alan:'1000', ph:'6.5', organik:'2', mevN:'50', mevP:'20', mevK:'80' })
  const [sonuc, setSonuc] = useState<any>(null)
  const set = (k: string) => (e: any) => setForm(f => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: b } = await supabase.from('bahceler').select('*').eq('user_id', data.user.id)
      setBahceler(b || [])
    })
  }, [])

  const hesapla = () => {
    const ihtiyac = NPK_IHTIYAC[form.urun] || NPK_IHTIYAC['Genel']
    const alan = parseFloat(form.alan) / 1000 // dekar
    const ph = parseFloat(form.ph)
    const organik = parseFloat(form.organik)

    // pH düzeltme faktörü
    const phFaktor = ph < 5.5 ? 1.3 : ph > 7.5 ? 1.2 : 1.0
    // Organik madde düzeltme
    const orgFaktor = organik > 3 ? 0.8 : organik < 1 ? 1.2 : 1.0

    const hedefN = Math.round(ihtiyac.N * alan * phFaktor * orgFaktor)
    const hedefP = Math.round(ihtiyac.P * alan * phFaktor)
    const hedefK = Math.round(ihtiyac.K * alan)

    const eksikN = Math.max(0, hedefN - parseFloat(form.mevN))
    const eksikP = Math.max(0, hedefP - parseFloat(form.mevP))
    const eksikK = Math.max(0, hedefK - parseFloat(form.mevK))

    // Gübre miktarı hesapla
    const ureKg = Math.round(eksikN / 0.46)
    const dapKg = Math.round(Math.min(eksikN * 0.4, eksikP) / 0.18)
    const tspKg = Math.round(Math.max(0, eksikP - dapKg * 0.46) / 0.46)
    const kkKg  = Math.round(eksikK / 0.60)

    setSonuc({
      hedef: { N: hedefN, P: hedefP, K: hedefK },
      eksik: { N: eksikN, P: eksikP, K: eksikK },
      tavsiye: [
        ureKg > 0 ? { ad:'Ure', miktar:ureKg, birim:'kg', renk:'#e3f2fd', aciklama:'Azot kaynagi' } : null,
        dapKg > 0 ? { ad:'DAP', miktar:dapKg, birim:'kg', renk:'#f3e5f5', aciklama:'N ve P kaynagi' } : null,
        tspKg > 0 ? { ad:'TSP', miktar:tspKg, birim:'kg', renk:'#fce4ec', aciklama:'Fosfor kaynagi' } : null,
        kkKg  > 0 ? { ad:'Potasyum Klorur', miktar:kkKg, birim:'kg', renk:'#fff8e1', aciklama:'Potasyum kaynagi' } : null,
      ].filter(Boolean),
      uygulama: ihtiyac.aciklama,
      phUyari: ph < 5.5 ? 'Toprak cok asidik! Kalsit (250-500 kg/da) uygulayin.' : ph > 7.5 ? 'Toprak alkalin! Kukurt (50-100 kg/da) uygulayin.' : null,
    })
  }

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Gubre Tavsiye Motoru</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>NPK hesabi ve gubre programi</p>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Bahce Bilgileri</h3>
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Urun</label>
              <select value={form.urun} onChange={set('urun')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                {Object.keys(NPK_IHTIYAC).map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            {[
              {k:'alan',l:'Alan (m²)',p:'1000'},
              {k:'ph',l:'Toprak pH',p:'6.5'},
              {k:'organik',l:'Organik Madde (%)',p:'2.0'},
            ].map(({k,l,p}) => (
              <div key={k} style={{marginBottom:12}}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                <input type="number" step="0.1" value={(form as any)[k]} onChange={set(k)} placeholder={p}
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            ))}
          </div>

          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Mevcut Besin Degerleri (kg/da)</h3>
            {[
              {k:'mevN',l:'Azot (N)',c:'#1565c0'},
              {k:'mevP',l:'Fosfor (P)',c:'#6a1b9a'},
              {k:'mevK',l:'Potasyum (K)',c:'#e65100'},
            ].map(({k,l,c}) => (
              <div key={k} style={{marginBottom:12}}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:c,marginBottom:4}}>{l}</label>
                <input type="number" value={(form as any)[k]} onChange={set(k)}
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            ))}
            <button onClick={hesapla} style={{width:'100%',background:'#547136',color:'white',border:'none',borderRadius:12,padding:'13px',fontSize:15,fontWeight:700,cursor:'pointer',marginTop:4}}>
              Hesapla
            </button>
          </div>
        </div>

        <div>
          {sonuc ? (
            <div style={{display:'flex',flexDirection:'column',gap:14}}>
              {sonuc.phUyari && (
                <div style={{background:'#ffebee',border:'1px solid #ffcdd2',borderRadius:14,padding:16}}>
                  <p style={{color:'#c62828',fontWeight:600,margin:0,fontSize:14}}>pH Uyarisi: {sonuc.phUyari}</p>
                </div>
              )}
              <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
                <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Hedef NPK (kg/da)</h3>
                {[
                  {l:'Azot (N)',hedef:sonuc.hedef.N,eksik:sonuc.eksik.N,c:'#1565c0',bg:'#e3f2fd'},
                  {l:'Fosfor (P)',hedef:sonuc.hedef.P,eksik:sonuc.eksik.P,c:'#6a1b9a',bg:'#f3e5f5'},
                  {l:'Potasyum (K)',hedef:sonuc.hedef.K,eksik:sonuc.eksik.K,c:'#e65100',bg:'#fff8e1'},
                ].map(({l,hedef,eksik,c,bg}) => (
                  <div key={l} style={{marginBottom:12,background:bg,borderRadius:10,padding:12}}>
                    <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                      <span style={{fontWeight:600,color:c,fontSize:14}}>{l}</span>
                      <span style={{fontSize:13,color:'#888'}}>Hedef: {hedef} kg/da</span>
                    </div>
                    <div style={{height:8,background:'rgba(0,0,0,0.1)',borderRadius:4,overflow:'hidden'}}>
                      <div style={{height:'100%',width:Math.min(100,(hedef-eksik)/hedef*100)+'%',background:c,borderRadius:4}} />
                    </div>
                    {eksik > 0 && <p style={{fontSize:12,color:c,margin:'6px 0 0',fontWeight:600}}>{eksik} kg/da eksik</p>}
                  </div>
                ))}
              </div>

              <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
                <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Tavsiye Edilen Gubreler</h3>
                {sonuc.tavsiye.length === 0 ? (
                  <p style={{color:'#2e7d32',fontWeight:500}}>Gubre ihtiyaci yok! Toprak dengeli.</p>
                ) : sonuc.tavsiye.map((t: any, i: number) => (
                  <div key={i} style={{background:t.renk,borderRadius:12,padding:'12px 16px',marginBottom:10,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                    <div>
                      <p style={{fontWeight:700,fontSize:15,margin:'0 0 2px'}}>{t.ad}</p>
                      <p style={{fontSize:12,color:'#666',margin:0}}>{t.aciklama}</p>
                    </div>
                    <div style={{textAlign:'right'}}>
                      <p style={{fontWeight:800,fontSize:18,margin:'0 0 1px',color:'#2f3d22'}}>{t.miktar}</p>
                      <p style={{fontSize:12,color:'#888',margin:0}}>{t.birim}</p>
                    </div>
                  </div>
                ))}
                <div style={{background:'#e8f5e9',borderRadius:10,padding:12,marginTop:10}}>
                  <p style={{fontSize:13,color:'#2e7d32',margin:0,fontWeight:500}}>Uygulama Notu: {sonuc.uygulama}</p>
                </div>
              </div>
            </div>
          ) : (
            <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
              <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Gubre Listesi (Referans)</h3>
              {GUBRE_LISTESI.map(g => (
                <div key={g.ad} style={{display:'flex',alignItems:'center',gap:12,padding:'10px',borderRadius:10,background:g.renk,marginBottom:8}}>
                  <div style={{flex:1}}>
                    <p style={{margin:0,fontWeight:600,fontSize:14}}>{g.ad}</p>
                    <p style={{margin:'2px 0 0',fontSize:12,color:'#666'}}>{g.NPK}</p>
                  </div>
                  <span style={{fontSize:12,color:'#888'}}>{g.tip}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
