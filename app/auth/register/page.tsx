'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function RegisterPage() {
  const [form, setForm] = useState({ email:'', sifre:'', ad:'' })
  const [hata, setHata] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  const kayit = async () => {
    setYukleniyor(true)
    setHata('')
    const { error } = await createClient().auth.signUp({ email: form.email, password: form.sifre })
    if (error) { setHata(error.message); setYukleniyor(false) }
    else window.location.href = '/dashboard'
  }

  return (
    <div style={{minHeight:'100vh',background:'#2f3d22',display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
      <div style={{width:'100%',maxWidth:380}}>
        <div style={{textAlign:'center',marginBottom:32}}>
          <p style={{fontSize:56,margin:0}}>🌿</p>
          <h1 style={{color:'white',fontSize:28,margin:'12px 0 4px',fontWeight:'bold'}}>Kayit Ol</h1>
        </div>
        <div style={{background:'white',borderRadius:20,padding:28,boxShadow:'0 20px 60px rgba(0,0,0,0.3)'}}>
          {hata && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:16,fontSize:14}}>{hata}</div>}
          {[
            {k:'ad',label:'Ad Soyad',ph:'Ahmet Yilmaz',type:'text'},
            {k:'email',label:'E-posta',ph:'ornek@mail.com',type:'email'},
            {k:'sifre',label:'Sifre',ph:'En az 6 karakter',type:'password'},
          ].map(({k,label,ph,type})=>(
            <div key={k} style={{marginBottom:14}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>{label}</label>
              <input type={type} value={(form as any)[k]} onChange={set(k)} placeholder={ph}
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
          ))}
          <button onClick={kayit} disabled={yukleniyor}
            style={{width:'100%',background:'#547136',color:'white',border:'none',borderRadius:10,padding:'12px',fontSize:15,fontWeight:600,cursor:'pointer',marginTop:6}}>
            {yukleniyor ? 'Kaydediliyor...' : 'Kayit Ol'}
          </button>
          <p style={{textAlign:'center',marginTop:16,fontSize:14,color:'#666'}}>
            Hesabin var mi? <Link href="/auth/login" style={{color:'#547136',fontWeight:600}}>Giris yap</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
