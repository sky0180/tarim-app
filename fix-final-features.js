const fs = require('fs')

function yaz(yol, icerik) {
  const klasor = yol.split('/').slice(0, -1).join('/')
  if (klasor) fs.mkdirSync(klasor, { recursive: true })
  fs.writeFileSync(yol, icerik, 'utf8')
  console.log('OK:', yol)
}

const layout = `import { Sidebar } from '@/components/layout/Sidebar'
export default function Layout({ children }) {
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

// ─── 1. GÜBRE TAVSİYE MOTORU ─────────────────────────────────────────────────
yaz('app/gubre/page.tsx', `'use client'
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
`)
yaz('app/gubre/layout.tsx', layout)

// ─── 2. HASAT PLANLAMASI ──────────────────────────────────────────────────────
yaz('app/hasat-plan/page.tsx', `'use client'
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
`)
yaz('app/hasat-plan/layout.tsx', layout)

// ─── 3. BİTKİ BÜYÜME TAKİBİ ──────────────────────────────────────────────────
yaz('app/buyume/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function BuyumePage() {
  const [bitkiler, setBitkiler] = useState<any[]>([])
  const [kayitlar, setKayitlar] = useState<any[]>([])
  const [seciliBitki, setSeciliBitki] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ bitki_id:'', tarih: new Date().toISOString().split('T')[0], boy:'', agirlik:'', not:'' })
  const [userId, setUserId] = useState('')
  const [loading, setLoading] = useState(true)
  const set = (k: string) => (e: any) => setForm(f => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      const { data: b } = await supabase.from('bitkiler').select('id,ad,bahceler(ad)').eq('user_id', data.user.id)
      setBitkiler(b || [])
      setLoading(false)
    })
  }, [])

  const kaydet = () => {
    if (!form.bitki_id || !form.tarih) { alert('Bitki ve tarih zorunlu'); return }
    const yeni = {
      id: Date.now().toString(),
      ...form,
      boy: parseFloat(form.boy) || 0,
      agirlik: parseFloat(form.agirlik) || 0,
      bitki: bitkiler.find(b => b.id === form.bitki_id),
    }
    setKayitlar(prev => [yeni, ...prev])
    setModal(false)
    setForm({ bitki_id:'', tarih: new Date().toISOString().split('T')[0], boy:'', agirlik:'', not:'' })
  }

  const filtreleniKayitlar = seciliBitki ? kayitlar.filter(k => k.bitki_id === seciliBitki) : kayitlar

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Buyume Takibi</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Boy, agirlik ve gelisim kaydi</p>
        </div>
        <button onClick={() => setModal(true)}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          + Olcum Ekle
        </button>
      </div>

      <div style={{display:'flex',gap:8,marginBottom:16,flexWrap:'wrap'}}>
        <button onClick={() => setSeciliBitki('')}
          style={{padding:'8px 16px',borderRadius:20,border:'none',cursor:'pointer',background:!seciliBitki?'#547136':'#f0f0f0',color:!seciliBitki?'white':'#555',fontSize:13}}>
          Hepsi
        </button>
        {bitkiler.slice(0,8).map(b => (
          <button key={b.id} onClick={() => setSeciliBitki(b.id)}
            style={{padding:'8px 16px',borderRadius:20,border:'none',cursor:'pointer',background:seciliBitki===b.id?'#547136':'#f0f0f0',color:seciliBitki===b.id?'white':'#555',fontSize:13}}>
            {b.ad}
          </button>
        ))}
      </div>

      {filtreleniKayitlar.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:48,margin:'0 0 12px'}}>📏</p>
          <h3 style={{color:'#444',margin:'0 0 8px'}}>Henuz olcum yok</h3>
          <p style={{color:'#888',fontSize:14,marginBottom:20}}>Bitkilerinizin boy ve agirligini duzenli kaydedin</p>
          <button onClick={() => setModal(true)}
            style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 24px',cursor:'pointer',fontSize:14}}>
            Olcum Ekle
          </button>
        </div>
      ) : (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',overflow:'hidden'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:14}}>
            <thead><tr style={{background:'#f9f9f9'}}>
              {['Bitki','Bahce','Tarih','Boy (cm)','Agirlik (g)','Not'].map(h => (
                <th key={h} style={{textAlign:'left',padding:'11px 16px',fontSize:12,color:'#888',fontWeight:700,textTransform:'uppercase'}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {filtreleniKayitlar.map(k => (
                <tr key={k.id} style={{borderTop:'1px solid #f0f0f0'}}>
                  <td style={{padding:'11px 16px',fontWeight:500}}>{k.bitki?.ad || '—'}</td>
                  <td style={{padding:'11px 16px',color:'#666'}}>{k.bitki?.bahceler?.ad || '—'}</td>
                  <td style={{padding:'11px 16px',color:'#666'}}>{k.tarih}</td>
                  <td style={{padding:'11px 16px',fontWeight:600,color:k.boy>0?'#2e7d32':'#ccc'}}>{k.boy > 0 ? k.boy + ' cm' : '—'}</td>
                  <td style={{padding:'11px 16px',fontWeight:600,color:k.agirlik>0?'#1565c0':'#ccc'}}>{k.agirlik > 0 ? k.agirlik + ' g' : '—'}</td>
                  <td style={{padding:'11px 16px',color:'#888',fontSize:13}}>{k.not || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:420}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Olcum Ekle</h3>
              <button onClick={() => setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>x</button>
            </div>
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bitki</label>
              <select value={form.bitki_id} onChange={set('bitki_id')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                <option value="">Secin</option>
                {bitkiler.map(b => <option key={b.id} value={b.id}>{b.ad}</option>)}
              </select>
            </div>
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Tarih</label>
              <input type="date" value={form.tarih} onChange={set('tarih')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Boy (cm)</label>
                <input type="number" value={form.boy} onChange={set('boy')} placeholder="25" style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Agirlik (g)</label>
                <input type="number" value={form.agirlik} onChange={set('agirlik')} placeholder="150" style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Gozlem Notu</label>
              <textarea value={form.not} onChange={set('not')} placeholder="Gelisim notlari..." style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:60,resize:'none'}} />
            </div>
            <div style={{display:'flex',gap:12}}>
              <button onClick={() => setModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>Iptal</button>
              <button onClick={kaydet} style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
`)
yaz('app/buyume/layout.tsx', layout)

// ─── 4. FORUM ────────────────────────────────────────────────────────────────
yaz('supabase/forum.sql', `-- Forum tablosu
CREATE TABLE IF NOT EXISTS public.forum_konular (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  baslik      text NOT NULL,
  icerik      text NOT NULL,
  kategori    text NOT NULL DEFAULT 'genel',
  begeni      int NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.forum_cevaplar (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  konu_id     uuid NOT NULL REFERENCES public.forum_konular(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  icerik      text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.forum_konular ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_cevaplar ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Forum herkese acik" ON public.forum_konular FOR SELECT USING (true);
CREATE POLICY "Kendi konusunu yonet" ON public.forum_konular FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Cevaplar herkese acik" ON public.forum_cevaplar FOR SELECT USING (true);
CREATE POLICY "Kendi cevabini yonet" ON public.forum_cevaplar FOR ALL USING (auth.uid() = user_id);
`)

yaz('app/forum/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const KATEGORI_RENK: Record<string, string> = {
  hastalik:'#ffebee', sulama:'#e3f2fd', gubre:'#e8f5e9',
  hasat:'#fff8e1', genel:'#f3e5f5', pazar:'#fff3e0'
}

export default function ForumPage() {
  const [konular, setKonular] = useState<any[]>([])
  const [userId, setUserId] = useState('')
  const [userProfil, setUserProfil] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [aktifKonu, setAktifKonu] = useState<any>(null)
  const [cevaplar, setCevaplar] = useState<any[]>([])
  const [form, setForm] = useState({ baslik:'', icerik:'', kategori:'genel' })
  const [yeniCevap, setYeniCevap] = useState('')
  const [filtre, setFiltre] = useState('hepsi')
  const set = (k: string) => (e: any) => setForm(f => ({ ...f, [k]: e.target.value }))

  const yukle = async () => {
    const supabase = createClient()
    try {
      const { data } = await supabase.from('forum_konular')
        .select('*, profiles(ad_soyad, email)')
        .order('created_at', { ascending: false })
      setKonular(data || [])
    } catch {
      // Tablo yoksa orn veri
      setKonular([
        { id:'1', baslik:'Domates yapraklari sariyor, ne yapmaliyim?', icerik:'Kuzey bahcedeki domateslerim sariyor.', kategori:'hastalik', begeni:12, created_at: new Date().toISOString(), profiles:{ ad_soyad:'Ahmet Y.', email:'a@a.com' } },
        { id:'2', baslik:'Bu yil sulama masraflarini nasil dusurdunuz?', icerik:'Damla sulama sistemine gectim.', kategori:'sulama', begeni:8, created_at: new Date().toISOString(), profiles:{ ad_soyad:'Fatma D.', email:'f@f.com' } },
        { id:'3', baslik:'Organik gubre onerileri', icerik:'Kimyasal kullanmak istemiyorum.', kategori:'gubre', begeni:15, created_at: new Date().toISOString(), profiles:{ ad_soyad:'Mehmet K.', email:'m@m.com' } },
      ])
    }
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
      setUserProfil(p)
      await yukle()
      setLoading(false)
    })
  }, [])

  const konuAc = async (konu: any) => {
    setAktifKonu(konu)
    const supabase = createClient()
    try {
      const { data } = await supabase.from('forum_cevaplar')
        .select('*, profiles(ad_soyad,email)')
        .eq('konu_id', konu.id)
        .order('created_at')
      setCevaplar(data || [])
    } catch { setCevaplar([]) }
  }

  const konuPaylas = async () => {
    if (!form.baslik || !form.icerik) { alert('Baslik ve icerik zorunlu'); return }
    const supabase = createClient()
    try {
      await supabase.from('forum_konular').insert({ user_id:userId, ...form })
    } catch {}
    setModal(false)
    setForm({ baslik:'', icerik:'', kategori:'genel' })
    await yukle()
  }

  const cevapGonder = async () => {
    if (!yeniCevap.trim() || !aktifKonu) return
    const supabase = createClient()
    try {
      await supabase.from('forum_cevaplar').insert({ konu_id:aktifKonu.id, user_id:userId, icerik:yeniCevap })
    } catch {}
    setCevaplar(prev => [...prev, { id:Date.now().toString(), icerik:yeniCevap, created_at:new Date().toISOString(), profiles:userProfil }])
    setYeniCevap('')
  }

  const filtrelendi = filtre === 'hepsi' ? konular : konular.filter(k => k.kategori === filtre)

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      {aktifKonu ? (
        <div>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:20}}>
            <button onClick={() => setAktifKonu(null)} style={{background:'#f0f0f0',border:'none',borderRadius:8,padding:'8px 12px',cursor:'pointer',fontSize:14}}>Geri</button>
            <h2 style={{fontSize:20,fontWeight:'bold',color:'#2f3d22',margin:0}}>{aktifKonu.baslik}</h2>
          </div>
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:14}}>
            <p style={{fontSize:15,color:'#333',lineHeight:1.6,margin:'0 0 12px'}}>{aktifKonu.icerik}</p>
            <p style={{fontSize:12,color:'#888',margin:0}}>{aktifKonu.profiles?.ad_soyad || aktifKonu.profiles?.email}</p>
          </div>
          <h3 style={{fontSize:16,fontWeight:600,marginBottom:12}}>Cevaplar ({cevaplar.length})</h3>
          {cevaplar.map(c => (
            <div key={c.id} style={{background:'white',borderRadius:12,border:'1px solid #eee',padding:16,marginBottom:8}}>
              <p style={{fontSize:14,color:'#333',margin:'0 0 8px',lineHeight:1.5}}>{c.icerik}</p>
              <p style={{fontSize:11,color:'#aaa',margin:0}}>{c.profiles?.ad_soyad || c.profiles?.email} · {new Date(c.created_at).toLocaleDateString('tr-TR')}</p>
            </div>
          ))}
          <div style={{display:'flex',gap:10,marginTop:16}}>
            <input value={yeniCevap} onChange={e=>setYeniCevap(e.target.value)} placeholder="Cevabinizi yazin..."
              onKeyDown={e=>e.key==='Enter'&&cevapGonder()}
              style={{flex:1,border:'1px solid #ddd',borderRadius:10,padding:'11px 14px',fontSize:14,outline:'none'}} />
            <button onClick={cevapGonder} disabled={!yeniCevap.trim()}
              style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
              Gonder
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
            <div>
              <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Topluluk Forumu</h2>
              <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Ciftcilerle bilgi paylasin</p>
            </div>
            <button onClick={() => setModal(true)}
              style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
              + Konu Ac
            </button>
          </div>

          <div style={{display:'flex',gap:8,marginBottom:16,flexWrap:'wrap'}}>
            {['hepsi','hastalik','sulama','gubre','hasat','pazar','genel'].map(k => (
              <button key={k} onClick={() => setFiltre(k)}
                style={{padding:'7px 16px',borderRadius:20,border:'none',cursor:'pointer',fontSize:13,background:filtre===k?'#547136':'#f0f0f0',color:filtre===k?'white':'#555',textTransform:'capitalize'}}>
                {k}
              </button>
            ))}
          </div>

          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {filtrelendi.map(k => (
              <div key={k.id} onClick={() => konuAc(k)}
                style={{background:'white',borderRadius:14,border:'1px solid #eee',padding:18,cursor:'pointer',transition:'box-shadow 0.15s'}}>
                <div style={{display:'flex',alignItems:'flex-start',gap:12,marginBottom:8}}>
                  <span style={{background:KATEGORI_RENK[k.kategori]||'#f5f5f5',color:'#555',fontSize:11,padding:'3px 10px',borderRadius:20,fontWeight:600,flexShrink:0,textTransform:'capitalize'}}>{k.kategori}</span>
                  <h3 style={{margin:0,fontSize:15,fontWeight:600,color:'#2f3d22',flex:1}}>{k.baslik}</h3>
                </div>
                <p style={{fontSize:13,color:'#888',margin:'0 0 8px',lineHeight:1.5}}>{k.icerik.slice(0,120)}{k.icerik.length>120?'...':''}</p>
                <div style={{display:'flex',alignItems:'center',gap:12,fontSize:12,color:'#aaa'}}>
                  <span>{k.profiles?.ad_soyad || k.profiles?.email}</span>
                  <span>{new Date(k.created_at).toLocaleDateString('tr-TR')}</span>
                  <span style={{marginLeft:'auto'}}>❤️ {k.begeni}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:520}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Yeni Konu</h3>
              <button onClick={() => setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>x</button>
            </div>
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Kategori</label>
              <select value={form.kategori} onChange={set('kategori')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                {['genel','hastalik','sulama','gubre','hasat','pazar'].map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Baslik</label>
              <input value={form.baslik} onChange={set('baslik')} placeholder="Sorunuzu veya konuyu yazin..."
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Icerik</label>
              <textarea value={form.icerik} onChange={set('icerik')} placeholder="Detaylari paylasın..." rows={5}
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',resize:'vertical'}} />
            </div>
            <div style={{display:'flex',gap:12}}>
              <button onClick={() => setModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>Iptal</button>
              <button onClick={konuPaylas} style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Paylas</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
`)
yaz('app/forum/layout.tsx', layout)

// ─── 5. VERİMLİLİK SKORU ─────────────────────────────────────────────────────
yaz('app/skor/page.tsx', `'use client'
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
`)
yaz('app/skor/layout.tsx', layout)

// ─── 6. YILLIK KARŞILAŞTIRMA ─────────────────────────────────────────────────
yaz('app/yillik/page.tsx', `'use client'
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
`)
yaz('app/yillik/layout.tsx', layout)

// ─── 7. TAHMİNİ HASAT GELİRİ ─────────────────────────────────────────────────
yaz('app/tahmini-gelir/page.tsx', `'use client'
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
`)
yaz('app/tahmini-gelir/layout.tsx', layout)

// ─── 8. SİDEBAR GÜNCELLE ─────────────────────────────────────────────────────
yaz('components/layout/Sidebar.tsx', `'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { grup:'ANA', items:[
    { href:'/dashboard',       i:'🏠', l:'Genel Bakis' },
  ]},
  { grup:'BAHCE', items:[
    { href:'/bahce',           i:'🌳', l:'Bahcelerim' },
    { href:'/bitki',           i:'🌱', l:'Bitkiler' },
    { href:'/operasyon',       i:'📋', l:'Operasyonlar' },
    { href:'/gorev',           i:'✅', l:'Gorev Yonetimi' },
    { href:'/takvim',          i:'📅', l:'Takvim' },
    { href:'/galeri',          i:'📷', l:'Foto Galerisi' },
    { href:'/qr',              i:'🔲', l:'QR Kodlar' },
    { href:'/buyume',          i:'📏', l:'Buyume Takibi' },
  ]},
  { grup:'TARIM', items:[
    { href:'/ekim-takvimi',    i:'🗓️', l:'Ekim Takvimi' },
    { href:'/sulama',          i:'💧', l:'Sulama Rehberi' },
    { href:'/sulama-program',  i:'📆', l:'Sulama Programi' },
    { href:'/hava',            i:'🌤️', l:'Hava Tahmini' },
    { href:'/teshis',          i:'🔬', l:'Hastalik Teshis' },
    { href:'/ilac',            i:'🧪', l:'Ilac ve Gubre' },
    { href:'/gubre',           i:'🌱', l:'Gubre Motoru' },
    { href:'/toprak',          i:'🌍', l:'Toprak Analizi' },
    { href:'/hasat-plan',      i:'🌾', l:'Hasat Planlamasi' },
    { href:'/verim',           i:'📦', l:'Verim Takibi' },
    { href:'/pazar',           i:'📈', l:'Pazar Fiyatlari' },
    { href:'/market',          i:'🛒', l:'Tarim Marketi' },
  ]},
  { grup:'FINANS', items:[
    { href:'/finans',          i:'💰', l:'Finanslar' },
    { href:'/rapor',           i:'📊', l:'Raporlar' },
    { href:'/yillik',          i:'📅', l:'Yillik Karsilastirma' },
    { href:'/tahmini-gelir',   i:'🔮', l:'Tahmini Gelir' },
    { href:'/skor',            i:'⭐', l:'Verimlilik Skoru' },
  ]},
  { grup:'TOPLULUK', items:[
    { href:'/forum',           i:'💬', l:'Forum' },
    { href:'/sohbet',          i:'📩', l:'Mesajlar' },
    { href:'/market',          i:'🛒', l:'Market' },
    { href:'/ekip',            i:'👥', l:'Ekip' },
  ]},
  { grup:'ARACLAR', items:[
    { href:'/ai-danisman',     i:'✨', l:'AI Danisман' },
    { href:'/bildirim',        i:'🔔', l:'Bildirimler' },
    { href:'/whatsapp',        i:'📱', l:'WhatsApp' },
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
      <Link href={href} onClick={() => setAcik(false)}
        style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,textDecoration:'none',fontSize:13,fontWeight:aktif?600:400,color:aktif?'white':'#9dbf85',background:aktif?'#547136':'transparent',transition:'all 0.15s'}}>
        <span style={{fontSize:16,flexShrink:0}}>{i}</span>
        <span>{l}</span>
      </Link>
    )
  }

  const SidebarContent = () => (
    <>
      <div style={{padding:'18px 14px 14px',borderBottom:'1px solid #3d5230',flexShrink:0}}>
        <p style={{color:'white',fontSize:17,fontWeight:'bold',margin:0}}>Akilli Bahce</p>
        <p style={{color:'#8aab6e',fontSize:11,margin:'2px 0 0'}}>Tarim Yonetim v2.0</p>
      </div>
      <nav style={{flex:1,padding:'8px 8px',overflowY:'auto'}}>
        {NAV.map(({grup,items}) => (
          <div key={grup} style={{marginBottom:6}}>
            <p style={{fontSize:9,fontWeight:700,color:'#6a8a5a',margin:'8px 12px 4px',letterSpacing:1}}>{grup}</p>
            {items.map(item => <NavLink key={item.href} {...item} />)}
          </div>
        ))}
      </nav>
      <div style={{padding:'8px 8px',borderTop:'1px solid #3d5230',flexShrink:0}}>
        <Link href="/pro" onClick={() => setAcik(false)}
          style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,background:'rgba(230,81,0,0.15)',color:'#ffab76',textDecoration:'none',fontSize:13,marginBottom:4}}>
          <span>⭐</span> Pro Uyelik
        </Link>
        <Link href="/profil" onClick={() => setAcik(false)}
          style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,color:'#9dbf85',textDecoration:'none',fontSize:13}}>
          <span>👤</span> Profilim
        </Link>
        <Link href="/admin" onClick={() => setAcik(false)}
          style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,color:'#9dbf85',textDecoration:'none',fontSize:13}}>
          <span>⚙️</span> Admin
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
      <aside style={{width:210,minHeight:'100vh',background:'#2f3d22',display:'flex',flexDirection:'column',flexShrink:0}} className="sb-d">
        <SidebarContent />
      </aside>
      <div style={{position:'fixed',top:0,left:0,right:0,zIndex:40,background:'#2f3d22',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 16px'}} className="sb-m">
        <span style={{color:'white',fontWeight:'bold',fontSize:16}}>Akilli Bahce</span>
        <button onClick={() => setAcik(true)} style={{background:'none',border:'none',color:'white',fontSize:24,cursor:'pointer',padding:0}}>☰</button>
      </div>
      {acik && (
        <div style={{position:'fixed',inset:0,zIndex:50,display:'flex'}}>
          <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.5)'}} onClick={() => setAcik(false)} />
          <aside style={{position:'relative',width:230,background:'#2f3d22',display:'flex',flexDirection:'column',height:'100%',boxShadow:'4px 0 20px rgba(0,0,0,0.3)'}}>
            <button onClick={() => setAcik(false)} style={{position:'absolute',top:12,right:12,background:'none',border:'none',color:'white',fontSize:20,cursor:'pointer'}}>x</button>
            <SidebarContent />
          </aside>
        </div>
      )}
      <style>{\`
        @media(max-width:768px){.sb-d{display:none!important}}
        @media(min-width:769px){.sb-m{display:none!important}}
      \`}</style>
    </>
  )
}
`)

console.log('\n✅ TAMAMLANDI! Eklenenler:')
console.log('1. Gubre Tavsiye Motoru - NPK hesabi, pH duzeltme, gubre miktarlari')
console.log('2. Hasat Planlamasi - Yaklasan/gecen hasatlar, acil uyarilar')
console.log('3. Buyume Takibi - Boy ve agirlik olcum kaydi')
console.log('4. Forum - Topluluk, konu ac, cevap ver, kategori filtre')
console.log('5. Verimlilik Skoru - Bahce bazli 100 uzerinden performans puani')
console.log('6. Yillik Karsilastirma - Yillara gore gelir/gider grafik ve tablo')
console.log('7. Tahmini Hasat Geliri - Verim tablolari + pazar fiyati = gelir tahmini')
console.log('')
console.log('Forum icin: Supabase > SQL Editor > supabase/forum.sql calistirin')
console.log('')
console.log('Toplam: 40 sayfa')
console.log('')
console.log('rmdir /s /q .next && npm run dev')
