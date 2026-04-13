'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const TIP_RENK = { ilac:'#f3e5f5', gubre:'#e8f5e9', yaprak_gubre:'#e3f2fd', diger:'#fff8e1' }
const TIP_IKON = { ilac:'🧪', gubre:'🌱', yaprak_gubre:'🍃', diger:'📋' }

export default function IlacPage() {
  const [userId, setUserId] = useState('')
  const [bahceler, setBahceler] = useState([])
  const [kayitlar, setKayitlar] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [filtre, setFiltre] = useState('hepsi')
  const [form, setForm] = useState({
    bahce_id:'', tip:'ilac', urun_adi:'', doz:'', doz_birim:'ml/L',
    tarih: new Date().toISOString().split('T')[0],
    sonraki_uygulama:'', bekleme_suresi:'', notlar:''
  })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const yukle = async (uid) => {
    const supabase = createClient()
    const [b, ops] = await Promise.all([
      supabase.from('bahceler').select('id,ad').eq('user_id', uid),
      supabase.from('operasyonlar').select('*,bahceler(ad)')
        .eq('user_id', uid)
        .in('tip', ['ilaclama','gübreleme'])
        .order('tarih', { ascending: false }),
    ])
    setBahceler(b.data || [])
    setKayitlar(ops.data || [])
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

  const kaydet = async () => {
    if (!form.bahce_id || !form.urun_adi) { alert('Bahce ve urun adi zorunlu'); return }
    const supabase = createClient()
    const notlar = [
      form.urun_adi,
      form.doz ? 'Doz: ' + form.doz + ' ' + form.doz_birim : '',
      form.bekleme_suresi ? 'Bekleme: ' + form.bekleme_suresi + ' gun' : '',
      form.sonraki_uygulama ? 'Sonraki: ' + form.sonraki_uygulama : '',
      form.notlar,
    ].filter(Boolean).join(' | ')

    await supabase.from('operasyonlar').insert({
      user_id: userId, bahce_id: form.bahce_id,
      tip: form.tip === 'ilac' ? 'ilaclama' : 'gübreleme',
      tarih: form.tarih, notlar,
      tamamlandi: true,
    })
    setModal(false)
    setForm({ bahce_id:'', tip:'ilac', urun_adi:'', doz:'', doz_birim:'ml/L', tarih: new Date().toISOString().split('T')[0], sonraki_uygulama:'', bekleme_suresi:'', notlar:'' })
    await yukle(userId)
  }

  const filtrelendi = filtre === 'hepsi' ? kayitlar
    : filtre === 'ilac' ? kayitlar.filter(k => k.tip === 'ilaclama')
    : kayitlar.filter(k => k.tip === 'gübreleme')

  // Sonraki uygulama uyarısı
  const bugun = new Date().toISOString().split('T')[0]

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>🧪 Ilac ve Gubre Defteri</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Ne zaman ne uygulandigini takip edin</p>
        </div>
        <button onClick={() => setModal(true)}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          + Kayit Ekle
        </button>
      </div>

      {/* İstatistikler */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:20}}>
        {[
          {l:'Toplam Kayit',v:kayitlar.length,bg:'#f5f5f5',c:'#333'},
          {l:'Ilaclama',v:kayitlar.filter(k=>k.tip==='ilaclama').length,bg:'#f3e5f5',c:'#6a1b9a'},
          {l:'Gubreleme',v:kayitlar.filter(k=>k.tip==='gübreleme').length,bg:'#e8f5e9',c:'#2e7d32'},
        ].map(k => (
          <div key={k.l} style={{background:k.bg,borderRadius:14,padding:16,textAlign:'center'}}>
            <p style={{fontSize:24,fontWeight:'bold',color:k.c,margin:'0 0 4px'}}>{k.v}</p>
            <p style={{fontSize:13,color:'#666',margin:0}}>{k.l}</p>
          </div>
        ))}
      </div>

      {/* Filtre */}
      <div style={{display:'flex',gap:8,marginBottom:16}}>
        {[{v:'hepsi',l:'Hepsi'},{v:'ilac',l:'🧪 Ilaclar'},{v:'gubre',l:'🌱 Gubreler'}].map(({v,l}) => (
          <button key={v} onClick={() => setFiltre(v)}
            style={{padding:'8px 16px',borderRadius:10,border:'none',cursor:'pointer',fontSize:13,background:filtre===v?'#547136':'#f0f0f0',color:filtre===v?'white':'#555',fontWeight:filtre===v?600:400}}>
            {l}
          </button>
        ))}
      </div>

      {filtrelendi.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:40,margin:'0 0 12px'}}>🧪</p>
          <p style={{color:'#888'}}>Henuz kayit yok.</p>
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {filtrelendi.map(k => {
            const notParcalar = (k.notlar || '').split(' | ')
            const urunAdi = notParcalar[0] || k.tip
            const ekBilgiler = notParcalar.slice(1)
            return (
              <div key={k.id} style={{background:'white',borderRadius:14,border:'1px solid #eee',padding:16,display:'flex',gap:14,alignItems:'flex-start'}}>
                <div style={{width:44,height:44,background:k.tip==='ilaclama'?'#f3e5f5':'#e8f5e9',borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>
                  {k.tip === 'ilaclama' ? '🧪' : '🌱'}
                </div>
                <div style={{flex:1}}>
                  <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:4}}>
                    <p style={{margin:0,fontWeight:600,fontSize:15}}>{urunAdi}</p>
                    <span style={{background:k.tip==='ilaclama'?'#f3e5f5':'#e8f5e9',color:k.tip==='ilaclama'?'#6a1b9a':'#2e7d32',padding:'2px 10px',borderRadius:20,fontSize:11,fontWeight:500}}>
                      {k.tip === 'ilaclama' ? 'Ilac' : 'Gubre'}
                    </span>
                  </div>
                  <p style={{margin:'0 0 4px',fontSize:13,color:'#888'}}>
                    📅 {k.tarih} · 🌳 {k.bahceler?.ad}
                  </p>
                  {ekBilgiler.length > 0 && (
                    <div style={{display:'flex',flexWrap:'wrap',gap:6,marginTop:6}}>
                      {ekBilgiler.map((b, i) => (
                        <span key={i} style={{background:'#f5f5f5',color:'#666',padding:'3px 10px',borderRadius:20,fontSize:12}}>{b}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:480,maxHeight:'90vh',overflowY:'auto'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Yeni Kayit</h3>
              <button onClick={() => setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>×</button>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:14}}>
              {[{v:'ilac',l:'🧪 Ilac'},{v:'gubre',l:'🌱 Gubre'}].map(({v,l}) => (
                <button key={v} onClick={() => setForm(f => ({ ...f, tip: v }))}
                  style={{padding:'10px',borderRadius:10,border:'1px solid',borderColor:form.tip===v?'#547136':'#ddd',background:form.tip===v?'#f1f8e9':'white',cursor:'pointer',fontWeight:form.tip===v?600:400,fontSize:14}}>
                  {l}
                </button>
              ))}
            </div>

            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bahce *</label>
              <select value={form.bahce_id} onChange={set('bahce_id')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                <option value="">Secin</option>
                {bahceler.map(b => <option key={b.id} value={b.id}>{b.ad}</option>)}
              </select>
            </div>

            {[{k:'urun_adi',l:'Urun Adi *',p:'Ornek: Confidor, DAP Gubre'}].map(({k,l,p}) => (
              <div key={k} style={{marginBottom:12}}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                <input value={form[k]} onChange={set(k)} placeholder={p}
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            ))}

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Doz</label>
                <input value={form.doz} onChange={set('doz')} placeholder="2.5"
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Birim</label>
                <select value={form.doz_birim} onChange={set('doz_birim')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                  {['ml/L','g/L','kg/da','L/da','tablet'].map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Uygulama Tarihi</label>
                <input type="date" value={form.tarih} onChange={set('tarih')}
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bekleme Suresi (gun)</label>
                <input type="number" value={form.bekleme_suresi} onChange={set('bekleme_suresi')} placeholder="7"
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            </div>

            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Sonraki Uygulama</label>
              <input type="date" value={form.sonraki_uygulama} onChange={set('sonraki_uygulama')}
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>

            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Notlar</label>
              <textarea value={form.notlar} onChange={set('notlar')} placeholder="Ekstra notlar..."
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
