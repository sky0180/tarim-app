'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sifre, setSifre] = useState('')
  const [hata, setHata] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)

  const girisYap = async () => {
    if (!email || !sifre) return
    setYukleniyor(true)
    setHata('')
    const { error } = await createClient().auth.signInWithPassword({ email, password: sifre })
    if (error) {
      setHata(error.message.includes('Invalid') ? 'Email veya sifre hatali' : error.message)
      setYukleniyor(false)
    } else {
      window.location.href = '/dashboard'
    }
  }

  return (
    <div style={{minHeight:'100vh',background:'#2f3d22',display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
      <div style={{width:'100%',maxWidth:380}}>
        <div style={{textAlign:'center',marginBottom:32}}>
          <p style={{fontSize:56,margin:0}}>🌿</p>
          <h1 style={{color:'white',fontSize:28,margin:'12px 0 4px',fontWeight:'bold'}}>Akilli Bahce</h1>
          <p style={{color:'#8aab6e',fontSize:14,margin:0}}>Tarim Yonetim Sistemi</p>
        </div>
        <div style={{background:'white',borderRadius:20,padding:28,boxShadow:'0 20px 60px rgba(0,0,0,0.3)'}}>
          {hata && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:16,fontSize:14}}>{hata}</div>}
          <div style={{marginBottom:14}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>E-posta</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
          <div style={{marginBottom:20}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Sifre</label>
            <input type="password" value={sifre} onChange={e=>setSifre(e.target.value)}
              placeholder="••••••••"
              onKeyDown={e=>e.key==='Enter'&&girisYap()}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
          <button onClick={girisYap} disabled={yukleniyor||!email||!sifre}
            style={{width:'100%',background:'#547136',color:'white',border:'none',borderRadius:10,padding:'12px',fontSize:15,fontWeight:600,cursor:'pointer'}}>
            {yukleniyor ? 'Giris yapiliyor...' : 'Giris Yap'}
          </button>
          <p style={{textAlign:'center',marginTop:16,fontSize:14,color:'#666'}}>
            Hesabin yok mu? <Link href="/auth/register" style={{color:'#547136',fontWeight:600}}>Kayit ol</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
