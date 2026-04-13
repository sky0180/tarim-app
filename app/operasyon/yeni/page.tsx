'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

const TIPLER = [{v:'sulama',l:'💧 Sulama'},{v:'ilaclama',l:'🧪 Ilaclama'},{v:'gübreleme',l:'🌱 Gubreleme'},{v:'budama',l:'✂️ Budama'},{v:'hasat',l:'🌾 Hasat'},{v:'diger',l:'📋 Diger'}]

export default function YeniOperasyonPage() {
  const sp = useSearchParams()
  const [bahceler, setBahceler] = useState<any[]>([])
  const [form, setForm] = useState({ bahce_id:sp.get('bahce')||'', tip:'sulama', tarih:new Date().toISOString().split('T')[0], maliyet:'', notlar:'', tamamlandi:false })
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  useEffect(() => {
    createClient().from('bahceler').select('id,ad').then(({ data }) => setBahceler(data||[]))
  }, [])

  const kaydet = async () => {
    if (!form.bahce_id) { setHata('Bahce secimi zorunlu'); return }
    setYukleniyor(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { window.location.href = '/auth/login'; return }
    const { error } = await supabase.from('operasyonlar').insert({
      user_id: user.id, bahce_id: form.bahce_id, tip: form.tip,
      tarih: form.tarih, maliyet: form.maliyet ? parseFloat(form.maliyet) : null,
      notlar: form.notlar||null, tamamlandi: form.tamamlandi
    })
    if (error) { setHata(error.message); setYukleniyor(false) }
    else window.location.href = '/operasyon'
  }

  return (
    <div style={{maxWidth:520}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
        <Link href="/operasyon" style={{background:'#f0f0f0',padding:'8px 12px',borderRadius:8,textDecoration:'none',color:'#333',fontSize:14}}>← Geri</Link>
        <h2 style={{fontSize:24,fontWeight:'bold',color:'#2f3d22',margin:0}}>Yeni Operasyon</h2>
      </div>
      <div style={{background:'white',borderRadius:20,border:'1px solid #eee',padding:24}}>
        {hata && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:16,fontSize:14}}>{hata}</div>}
        <div style={{marginBottom:16}}>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Bahce *</label>
          <select value={form.bahce_id} onChange={set('bahce_id')}
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
            <option value="">Bahce secin</option>
            {bahceler.map(b=><option key={b.id} value={b.id}>{b.ad}</option>)}
          </select>
        </div>
        <div style={{marginBottom:16}}>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:8}}>Operasyon Tipi</label>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8}}>
            {TIPLER.map(({v,l})=>(
              <label key={v} style={{display:'flex',alignItems:'center',justifyContent:'center',padding:'10px 8px',border:'1px solid',borderColor:form.tip===v?'#547136':'#ddd',borderRadius:10,cursor:'pointer',fontSize:13,background:form.tip===v?'#f1f8e9':'white',textAlign:'center'}}>
                <input type="radio" name="tip" value={v} checked={form.tip===v} onChange={set('tip')} style={{display:'none'}} />{l}
              </label>
            ))}
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16}}>
          <div>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Tarih</label>
            <input type="date" value={form.tarih} onChange={set('tarih')}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
          <div>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Maliyet (₺)</label>
            <input type="number" value={form.maliyet} onChange={set('maliyet')} placeholder="0.00"
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
        </div>
        <div style={{marginBottom:16}}>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Notlar</label>
          <textarea value={form.notlar} onChange={set('notlar')} placeholder="Ekstra notlar..."
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:70,resize:'none'}} />
        </div>
        <label style={{display:'flex',alignItems:'center',gap:8,fontSize:14,color:'#555',marginBottom:20,cursor:'pointer'}}>
          <input type="checkbox" checked={form.tamamlandi} onChange={e=>setForm(f=>({...f,tamamlandi:e.target.checked}))} />
          Tamamlandi olarak isaretle
        </label>
        <div style={{display:'flex',gap:12}}>
          <Link href="/operasyon" style={{flex:1,textAlign:'center',padding:'11px',border:'1px solid #ddd',borderRadius:10,textDecoration:'none',color:'#555',fontSize:14}}>Iptal</Link>
          <button onClick={kaydet} disabled={yukleniyor}
            style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>
            {yukleniyor ? 'Kaydediliyor...' : '📋 Ekle'}
          </button>
        </div>
      </div>
    </div>
  )
}
