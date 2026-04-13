'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function ProfilPage() {
  const [profil, setProfil] = useState<any>(null)
  const [form, setForm] = useState({ ad_soyad:'', telefon:'', sehir:'' })
  const [mesaj, setMesaj] = useState('')
  const [userId, setUserId] = useState('')
  const set = (k: string) => (e: any) => setForm(f => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
      if (p) { setProfil(p); setForm({ ad_soyad:p.ad_soyad||'', telefon:p.telefon||'', sehir:p.sehir||'' }) }
    })
  }, [])

  const kaydet = async () => {
    const supabase = createClient()
    await supabase.from('profiles').update(form).eq('id', userId)
    setMesaj('Profil guncellendi!')
    setTimeout(() => setMesaj(''), 3000)
  }

  if (!profil) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div style={{maxWidth:520}}>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:24}}>Profilim</h2>

      {/* Pro durumu */}
      <div style={{background:profil.is_pro?'#2f3d22':'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16,display:'flex',alignItems:'center',gap:16}}>
        <span style={{fontSize:36}}>{profil.is_pro?'⭐':'🌱'}</span>
        <div style={{flex:1}}>
          <p style={{fontWeight:'bold',margin:0,color:profil.is_pro?'white':'#333'}}>{profil.is_pro?'Pro Uye':'Ucretsiz Plan'}</p>
          <p style={{fontSize:13,margin:'4px 0 0',color:profil.is_pro?'#8aab6e':'#888'}}>{profil.email}</p>
        </div>
        {!profil.is_pro && (
          <Link href="/pro" style={{background:'#e65100',color:'white',borderRadius:10,padding:'8px 16px',textDecoration:'none',fontSize:13,fontWeight:600}}>Pro Ol</Link>
        )}
      </div>

      {/* Herkese acik profil linki */}
      <div style={{background:'#e3f2fd',border:'1px solid #90caf9',borderRadius:16,padding:16,marginBottom:16}}>
        <p style={{fontWeight:600,color:'#1565c0',margin:'0 0 6px',fontSize:14}}>Herkese Acik Profil Linkin</p>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <code style={{flex:1,background:'white',borderRadius:8,padding:'8px 12px',fontSize:13,color:'#333',wordBreak:'break-all'}}>
            localhost:3000/ciftci/{userId}
          </code>
          <button onClick={() => {navigator.clipboard.writeText('localhost:3000/ciftci/'+userId);setMesaj('Link kopyalandi!')}}
            style={{background:'#1565c0',color:'white',border:'none',borderRadius:8,padding:'8px 14px',cursor:'pointer',fontSize:13,flexShrink:0}}>
            Kopyala
          </button>
        </div>
        <p style={{fontSize:12,color:'#1565c0',margin:'8px 0 0'}}>Bu linki paylasarak bahcelerinizi ve ilanlarinizi herkese gosterin</p>
      </div>

      {/* Bilgiler */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
        <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Kisisel Bilgiler</h3>
        {mesaj && <div style={{background:'#e8f5e9',color:'#2e7d32',padding:'10px 14px',borderRadius:10,marginBottom:14,fontSize:14}}>{mesaj}</div>}
        {[
          {k:'ad_soyad',l:'Ad Soyad',p:'Ahmet Yilmaz'},
          {k:'telefon',l:'Telefon',p:'+90 555 000 00 00'},
          {k:'sehir',l:'Sehir',p:'Adana'},
        ].map(({k,l,p}) => (
          <div key={k} style={{marginBottom:14}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>{l}</label>
            <input value={(form as any)[k]} onChange={set(k)} placeholder={p}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
        ))}
        <button onClick={kaydet} style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px 24px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Kaydet</button>
      </div>
    </div>
  )
}
