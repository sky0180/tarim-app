'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function VerimPage() {
  const [userId, setUserId] = useState('')
  const [bahceler, setBahceler] = useState([])
  const [gelirler, setGelirler] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ bahce_id:'', urun:'', miktar_kg:'', gelir:'', tarih: new Date().toISOString().split('T')[0], notlar:'' })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const yukle = async (uid) => {
    const supabase = createClient()
    const [b, g] = await Promise.all([
      supabase.from('bahceler').select('*').eq('user_id', uid),
      supabase.from('gelirler').select('*,bahceler(ad,alan_m2)').eq('user_id', uid).order('tarih', { ascending: false }),
    ])
    setBahceler(b.data || [])
    setGelirler(g.data || [])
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
    if (!form.urun || !form.miktar_kg) { alert('Urun ve miktar zorunlu'); return }
    const supabase = createClient()
    await supabase.from('gelirler').insert({
      user_id: userId, bahce_id: form.bahce_id || null,
      urun: form.urun, miktar_kg: parseFloat(form.miktar_kg),
      gelir: parseFloat(form.gelir) || 0,
      tarih: form.tarih, para_birimi: 'TRY',
      aciklama: form.notlar || null,
    })
    setModal(false)
    setForm({ bahce_id:'', urun:'', miktar_kg:'', gelir:'', tarih: new Date().toISOString().split('T')[0], notlar:'' })
    await yukle(userId)
  }

  // Bahçe bazlı verim özeti
  const bahceVerim = bahceler.map(b => {
    const bahceGelirler = gelirler.filter(g => g.bahce_id === b.id)
    const toplamKg = bahceGelirler.reduce((s, g) => s + (Number(g.miktar_kg) || 0), 0)
    const toplamGelir = bahceGelirler.reduce((s, g) => s + (Number(g.gelir) || 0), 0)
    const donumVerim = b.alan_m2 ? (toplamKg / (b.alan_m2 / 1000)).toFixed(1) : null
    return { ...b, toplamKg, toplamGelir, donumVerim, kayitSayisi: bahceGelirler.length }
  }).filter(b => b.kayitSayisi > 0)

  // Ürün bazlı özet
  const urunOzet = {}
  gelirler.forEach(g => {
    if (!urunOzet[g.urun]) urunOzet[g.urun] = { kg: 0, gelir: 0, sayi: 0 }
    urunOzet[g.urun].kg += Number(g.miktar_kg) || 0
    urunOzet[g.urun].gelir += Number(g.gelir) || 0
    urunOzet[g.urun].sayi++
  })

  const toplamKg = gelirler.reduce((s, g) => s + (Number(g.miktar_kg) || 0), 0)
  const toplamGelir = gelirler.reduce((s, g) => s + (Number(g.gelir) || 0), 0)

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>📦 Verim Takibi</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Hasat miktarlari ve donum verimi</p>
        </div>
        <button onClick={() => setModal(true)}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          + Hasat Kaydi
        </button>
      </div>

      {/* Genel özet */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,marginBottom:20}}>
        {[
          {l:'Toplam Hasat',v:toplamKg.toLocaleString('tr-TR')+' kg',i:'📦',bg:'#e8f5e9',c:'#2e7d32'},
          {l:'Toplam Gelir',v:'₺'+toplamGelir.toLocaleString('tr-TR'),i:'💰',bg:'#e3f2fd',c:'#1565c0'},
          {l:'Ortalama Fiyat',v:toplamKg>0?'₺'+(toplamGelir/toplamKg).toFixed(2)+'/kg':'—',i:'📊',bg:'#fff8e1',c:'#e65100'},
        ].map(k => (
          <div key={k.l} style={{background:k.bg,borderRadius:14,padding:18}}>
            <p style={{fontSize:28,margin:'0 0 6px'}}>{k.i}</p>
            <p style={{fontSize:20,fontWeight:'bold',color:k.c,margin:'0 0 2px'}}>{k.v}</p>
            <p style={{fontSize:13,color:'#666',margin:0}}>{k.l}</p>
          </div>
        ))}
      </div>

      {/* Bahçe bazlı verim */}
      {bahceVerim.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Bahce Bazli Verim</h3>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:12}}>
            {bahceVerim.map(b => (
              <div key={b.id} style={{background:'#f8f9fa',borderRadius:12,padding:16}}>
                <h4 style={{margin:'0 0 10px',fontSize:15,fontWeight:600,color:'#2f3d22'}}>{b.ad}</h4>
                <div style={{display:'flex',flexDirection:'column',gap:6}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:13}}>
                    <span style={{color:'#888'}}>Toplam hasat</span>
                    <span style={{fontWeight:600}}>{b.toplamKg.toLocaleString('tr-TR')} kg</span>
                  </div>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:13}}>
                    <span style={{color:'#888'}}>Toplam gelir</span>
                    <span style={{fontWeight:600,color:'#2e7d32'}}>₺{b.toplamGelir.toLocaleString('tr-TR')}</span>
                  </div>
                  {b.donumVerim && (
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:13}}>
                      <span style={{color:'#888'}}>Donum verimi</span>
                      <span style={{fontWeight:600,color:'#1565c0'}}>{b.donumVerim} kg/dekar</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ürün bazlı özet */}
      {Object.keys(urunOzet).length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Urun Bazli Ozet</h3>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:14}}>
            <thead><tr style={{background:'#f9f9f9'}}>
              {['Urun','Toplam (kg)','Toplam Gelir','Ort. Fiyat','Kayit'].map(h => (
                <th key={h} style={{textAlign:'left',padding:'10px 14px',fontSize:12,color:'#888',fontWeight:600,textTransform:'uppercase'}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {Object.entries(urunOzet).sort((a,b) => b[1].kg - a[1].kg).map(([urun, v]) => (
                <tr key={urun} style={{borderTop:'1px solid #f0f0f0'}}>
                  <td style={{padding:'10px 14px',fontWeight:500}}>{urun}</td>
                  <td style={{padding:'10px 14px'}}>{v.kg.toLocaleString('tr-TR')} kg</td>
                  <td style={{padding:'10px 14px',color:'#2e7d32',fontWeight:500}}>₺{v.gelir.toLocaleString('tr-TR')}</td>
                  <td style={{padding:'10px 14px',color:'#1565c0'}}>₺{v.kg > 0 ? (v.gelir/v.kg).toFixed(2) : '—'}/kg</td>
                  <td style={{padding:'10px 14px',color:'#888'}}>{v.sayi} kayit</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Son hasat kayıtları */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Son Hasat Kayitlari</h3>
        {gelirler.length === 0 ? (
          <p style={{color:'#888',fontSize:14,textAlign:'center',padding:20}}>Henuz kayit yok.</p>
        ) : (
          gelirler.slice(0,15).map(g => (
            <div key={g.id} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
              <span style={{fontSize:20}}>🌾</span>
              <div style={{flex:1}}>
                <p style={{margin:0,fontWeight:500,fontSize:14}}>{g.urun}</p>
                <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{g.bahceler?.ad} · {g.tarih}</p>
              </div>
              <div style={{textAlign:'right'}}>
                <p style={{margin:0,fontWeight:600,fontSize:14}}>{g.miktar_kg ? g.miktar_kg+' kg' : '—'}</p>
                {g.gelir > 0 && <p style={{margin:'1px 0 0',fontSize:12,color:'#2e7d32'}}>₺{Number(g.gelir).toLocaleString('tr-TR')}</p>}
              </div>
            </div>
          ))
        )}
      </div>

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:440}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Hasat Kaydi</h3>
              <button onClick={() => setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>×</button>
            </div>
            {[
              {k:'urun',l:'Urun Adi *',p:'Domates',t:'text'},
              {k:'miktar_kg',l:'Miktar (kg) *',p:'500',t:'number'},
              {k:'gelir',l:'Satis Geliri (₺)',p:'2500',t:'number'},
              {k:'tarih',l:'Tarih',p:'',t:'date'},
            ].map(({k,l,p,t}) => (
              <div key={k} style={{marginBottom:12}}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                <input type={t} value={form[k]} onChange={set(k)} placeholder={p}
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            ))}
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bahce</label>
              <select value={form.bahce_id} onChange={set('bahce_id')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                <option value="">Genel</option>
                {bahceler.map(b => <option key={b.id} value={b.id}>{b.ad}</option>)}
              </select>
            </div>
            <div style={{display:'flex',gap:12,marginTop:20}}>
              <button onClick={() => setModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>Iptal</button>
              <button onClick={kaydet} style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
