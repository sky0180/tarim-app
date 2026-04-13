'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const URUNLER = ['Domates','Biber','Patlican','Salatalik','Elma','Armut','Portakal','Limon','Uzum','Zeytin','Bugday','Misir','Pamuk','Diger']

export default function YeniBahcePage() {
  const [form, setForm] = useState({ ad:'', konum:'', alan_m2:'', urun_tipi:'', notlar:'' })
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  const kaydet = async () => {
    if (!form.ad.trim()) { setHata('Bahce adi gerekli'); return }
    setYukleniyor(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { window.location.href = '/auth/login'; return }
    const { data, error } = await supabase.from('bahceler').insert({
      user_id: user.id, ad: form.ad, konum: form.konum||null,
      alan_m2: form.alan_m2 ? parseFloat(form.alan_m2) : null,
      urun_tipi: form.urun_tipi||null, notlar: form.notlar||null,
      qr_kod: 'bahce_'+user.id+'_'+Date.now()
    }).select().single()
    if (error) { setHata(error.message); setYukleniyor(false) }
    else window.location.href = '/bahce/'+data.id
  }

  const input = (label:string, k:string, ph:string, type='text') => (
    <div style={{marginBottom:16}}>
      <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>{label}</label>
      <input type={type} value={(form as any)[k]} onChange={set(k)} placeholder={ph}
        style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
    </div>
  )

  return (
    <div style={{maxWidth:520}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
        <Link href="/bahce" style={{background:'#f0f0f0',border:'none',borderRadius:8,padding:'8px 12px',textDecoration:'none',color:'#333',fontSize:14}}>← Geri</Link>
        <h2 style={{fontSize:24,fontWeight:'bold',color:'#2f3d22',margin:0}}>Yeni Bahce</h2>
      </div>
      <div style={{background:'white',borderRadius:20,border:'1px solid #eee',padding:24}}>
        {hata && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:16,fontSize:14}}>{hata}</div>}
        {input('Bahce Adi *','ad','Kuzey Tarla')}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          <div style={{marginBottom:16}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Urun Tipi</label>
            <select value={form.urun_tipi} onChange={set('urun_tipi')}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
              <option value="">Secin</option>
              {URUNLER.map(u=><option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          {input('Alan (m2)','alan_m2','5000','number')}
        </div>
        {input('Konum','konum','Adana, Seyhan')}
        <div style={{marginBottom:20}}>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Notlar</label>
          <textarea value={form.notlar} onChange={set('notlar')} placeholder="Bu bahce hakkinda notlar..."
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:80,resize:'none'}} />
        </div>
        <div style={{display:'flex',gap:12}}>
          <Link href="/bahce" style={{flex:1,textAlign:'center',padding:'11px',border:'1px solid #ddd',borderRadius:10,textDecoration:'none',color:'#555',fontSize:14}}>Iptal</Link>
          <button onClick={kaydet} disabled={yukleniyor}
            style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>
            {yukleniyor ? 'Kaydediliyor...' : '🌿 Bahce Ekle'}
          </button>
        </div>
      </div>
    </div>
  )
}
