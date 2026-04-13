'use client'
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
