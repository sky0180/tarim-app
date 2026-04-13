'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const PH_RENK = (ph) => {
  if (ph < 5.5) return { bg:'#ffebee', c:'#c62828', l:'Cok Asidik' }
  if (ph < 6.0) return { bg:'#fff3e0', c:'#e65100', l:'Asidik' }
  if (ph < 7.0) return { bg:'#e8f5e9', c:'#2e7d32', l:'Ideal (6.0-7.0)' }
  if (ph < 7.5) return { bg:'#fff8e1', c:'#f57f17', l:'Hafif Alkalin' }
  return { bg:'#ffebee', c:'#c62828', l:'Cok Alkalin' }
}

export default function ToprakPage() {
  const [userId, setUserId] = useState('')
  const [bahceler, setBahceler] = useState([])
  const [analizler, setAnalizler] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [seciliBahce, setSeciliBahce] = useState(null)
  const [form, setForm] = useState({
    bahce_id:'', tarih: new Date().toISOString().split('T')[0],
    ph:'', nem:'', azot:'', fosfor:'', potasyum:'',
    organik_madde:'', notlar:''
  })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const yukle = async (uid) => {
    const supabase = createClient()
    const [b] = await Promise.all([
      supabase.from('bahceler').select('id,ad,alan_m2,urun_tipi').eq('user_id', uid),
    ])
    setBahceler(b.data || [])
    // Analizler notlar tablosundan simüle
    setAnalizler([])
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      await yukle(data.user.id)
      setLoading(false)
    })
  }, [])

  const kaydet = () => {
    if (!form.bahce_id) { alert('Bahce secin'); return }
    const yeni = {
      id: Date.now().toString(),
      ...form,
      ph: parseFloat(form.ph) || 0,
      nem: parseFloat(form.nem) || 0,
      azot: parseFloat(form.azot) || 0,
      fosfor: parseFloat(form.fosfor) || 0,
      potasyum: parseFloat(form.potasyum) || 0,
      organik_madde: parseFloat(form.organik_madde) || 0,
      bahce: bahceler.find(b => b.id === form.bahce_id),
    }
    setAnalizler(prev => [yeni, ...prev])
    setModal(false)
    setForm({ bahce_id:'', tarih: new Date().toISOString().split('T')[0], ph:'', nem:'', azot:'', fosfor:'', potasyum:'', organik_madde:'', notlar:'' })
  }

  const phBilgi = seciliBahce ? PH_RENK(seciliBahce.ph) : null

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>🌍 Toprak Analizi</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>pH, NPK ve nem takibi</p>
        </div>
        <button onClick={() => setModal(true)}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          + Analiz Ekle
        </button>
      </div>

      {/* pH rehberi */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>pH Referans Tablosu</h3>
        <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
          {[
            {r:'4.5-5.5',l:'Cok Asidik',c:'#c62828',bg:'#ffebee'},
            {r:'5.5-6.0',l:'Asidik',c:'#e65100',bg:'#fff3e0'},
            {r:'6.0-7.0',l:'Ideal',c:'#2e7d32',bg:'#e8f5e9'},
            {r:'7.0-7.5',l:'Hafif Alkalin',c:'#f57f17',bg:'#fff8e1'},
            {r:'7.5+',l:'Alkalin',c:'#c62828',bg:'#ffebee'},
          ].map(p => (
            <div key={p.r} style={{background:p.bg,borderRadius:10,padding:'8px 14px',textAlign:'center',flex:1,minWidth:100}}>
              <p style={{fontWeight:'bold',color:p.c,margin:'0 0 2px',fontSize:14}}>{p.r}</p>
              <p style={{fontSize:12,color:'#666',margin:0}}>{p.l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Analiz listesi */}
      {analizler.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:48,margin:'0 0 12px'}}>🌍</p>
          <h3 style={{color:'#444',margin:'0 0 8px'}}>Henuz analiz yok</h3>
          <p style={{color:'#888',fontSize:14,marginBottom:20}}>Toprak analiz sonuclarinizi kaydedin</p>
          <button onClick={() => setModal(true)}
            style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 24px',cursor:'pointer',fontSize:14}}>
            Analiz Ekle
          </button>
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:16}}>
          {analizler.map(a => {
            const ph = PH_RENK(a.ph)
            return (
              <div key={a.id} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,cursor:'pointer'}}
                onClick={() => setSeciliBahce(seciliBahce?.id === a.id ? null : a)}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:14}}>
                  <div>
                    <h4 style={{margin:'0 0 2px',fontSize:15,fontWeight:600}}>{a.bahce?.ad || 'Bahce'}</h4>
                    <p style={{margin:0,fontSize:12,color:'#888'}}>{a.tarih}</p>
                  </div>
                  {a.ph > 0 && (
                    <div style={{background:ph.bg,color:ph.c,padding:'6px 14px',borderRadius:20,textAlign:'center'}}>
                      <p style={{fontWeight:'bold',fontSize:16,margin:0}}>pH {a.ph}</p>
                      <p style={{fontSize:11,margin:0}}>{ph.l}</p>
                    </div>
                  )}
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8}}>
                  {[
                    {l:'N (Azot)',v:a.azot,b:'mg/kg',c:'#1565c0'},
                    {l:'P (Fosfor)',v:a.fosfor,b:'mg/kg',c:'#6a1b9a'},
                    {l:'K (Potasyum)',v:a.potasyum,b:'mg/kg',c:'#e65100'},
                    {l:'Nem',v:a.nem,b:'%',c:'#0277bd'},
                    {l:'Organik',v:a.organik_madde,b:'%',c:'#2e7d32'},
                  ].filter(x => x.v > 0).map(x => (
                    <div key={x.l} style={{background:'#f9f9f9',borderRadius:10,padding:10,textAlign:'center'}}>
                      <p style={{fontSize:16,fontWeight:'bold',color:x.c,margin:'0 0 2px'}}>{x.v}</p>
                      <p style={{fontSize:10,color:'#888',margin:'0 0 1px'}}>{x.b}</p>
                      <p style={{fontSize:10,color:'#aaa',margin:0}}>{x.l}</p>
                    </div>
                  ))}
                </div>
                {a.notlar && <p style={{fontSize:13,color:'#666',marginTop:12,borderTop:'1px solid #f0f0f0',paddingTop:10}}>{a.notlar}</p>}
              </div>
            )
          })}
        </div>
      )}

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:480,maxHeight:'90vh',overflowY:'auto'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Toprak Analizi</h3>
              <button onClick={() => setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>×</button>
            </div>
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bahce *</label>
              <select value={form.bahce_id} onChange={set('bahce_id')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                <option value="">Secin</option>
                {bahceler.map(b => <option key={b.id} value={b.id}>{b.ad}</option>)}
              </select>
            </div>
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Analiz Tarihi</label>
              <input type="date" value={form.tarih} onChange={set('tarih')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
              {[
                {k:'ph',l:'pH Degeri',p:'6.5'},
                {k:'nem',l:'Nem (%)',p:'35'},
                {k:'azot',l:'Azot N (mg/kg)',p:'150'},
                {k:'fosfor',l:'Fosfor P (mg/kg)',p:'45'},
                {k:'potasyum',l:'Potasyum K (mg/kg)',p:'200'},
                {k:'organik_madde',l:'Organik Madde (%)',p:'3.5'},
              ].map(({k,l,p}) => (
                <div key={k}>
                  <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                  <input type="number" step="0.1" value={form[k]} onChange={set(k)} placeholder={p}
                    style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                </div>
              ))}
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Notlar</label>
              <textarea value={form.notlar} onChange={set('notlar')} placeholder="Lab sonucu, gozlemler..."
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:60,resize:'none'}} />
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
