'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export default function YeniBitkiPage() {
  const sp = useSearchParams()
  const [bahceler, setBahceler] = useState<any[]>([])
  const [form, setForm] = useState({ bahce_id: sp.get('bahce')||'', ad:'', tur:'', ekim_tarihi:'', hasat_tarihi:'', durum:'saglikli', notlar:'' })
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  useEffect(() => {
    createClient().from('bahceler').select('id,ad').then(({ data }) => setBahceler(data||[]))
  }, [])

  const kaydet = async () => {
    if (!form.ad.trim() || !form.bahce_id) { setHata('Bitki adi ve bahce secimi zorunlu'); return }
    setYukleniyor(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { window.location.href = '/auth/login'; return }
    const { error } = await supabase.from('bitkiler').insert({
      user_id: user.id, bahce_id: form.bahce_id, ad: form.ad,
      tur: form.tur||null, ekim_tarihi: form.ekim_tarihi||null,
      hasat_tarihi: form.hasat_tarihi||null, durum: form.durum, notlar: form.notlar||null
    })
    if (error) { setHata(error.message); setYukleniyor(false) }
    else window.location.href = '/bitki'
  }

  return (
    <div style={{maxWidth:520}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
        <Link href="/bitki" style={{background:'#f0f0f0',padding:'8px 12px',borderRadius:8,textDecoration:'none',color:'#333',fontSize:14}}>← Geri</Link>
        <h2 style={{fontSize:24,fontWeight:'bold',color:'#2f3d22',margin:0}}>Yeni Bitki</h2>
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
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          {[{k:'ad',l:'Bitki Adi *',p:'Domates'},{k:'tur',l:'Tur / Cesit',p:'Cherry'}].map(({k,l,p})=>(
            <div key={k} style={{marginBottom:16}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>{l}</label>
              <input value={(form as any)[k]} onChange={set(k)} placeholder={p}
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
          ))}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          {[{k:'ekim_tarihi',l:'Ekim Tarihi'},{k:'hasat_tarihi',l:'Hasat Tarihi'}].map(({k,l})=>(
            <div key={k} style={{marginBottom:16}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>{l}</label>
              <input type="date" value={(form as any)[k]} onChange={set(k)}
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
          ))}
        </div>
        <div style={{marginBottom:20}}>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:8}}>Durum</label>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
            {[{v:'saglikli',l:'🟢 Saglikli'},{v:'hasta',l:'🔴 Hasta'},{v:'hasat_bekleniyor',l:'🟡 Hasat Bekliyor'},{v:'hasad_edildi',l:'⚪ Hasat Edildi'}].map(({v,l})=>(
              <label key={v} style={{display:'flex',alignItems:'center',gap:8,padding:'10px 12px',border:'1px solid',borderColor:form.durum===v?'#547136':'#ddd',borderRadius:10,cursor:'pointer',fontSize:13,background:form.durum===v?'#f1f8e9':'white'}}>
                <input type="radio" name="durum" value={v} checked={form.durum===v} onChange={set('durum')} style={{display:'none'}} />{l}
              </label>
            ))}
          </div>
        </div>
        <div style={{display:'flex',gap:12}}>
          <Link href="/bitki" style={{flex:1,textAlign:'center',padding:'11px',border:'1px solid #ddd',borderRadius:10,textDecoration:'none',color:'#555',fontSize:14}}>Iptal</Link>
          <button onClick={kaydet} disabled={yukleniyor}
            style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>
            {yukleniyor ? 'Kaydediliyor...' : '🌱 Bitki Ekle'}
          </button>
        </div>
      </div>
    </div>
  )
}
