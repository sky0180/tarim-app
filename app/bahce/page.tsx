'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function BahcelerPage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      supabase.from('bahceler').select('*').eq('user_id', data.user.id)
        .order('created_at', { ascending: false })
        .then(({ data: d }) => { setBahceler(d||[]); setLoading(false) })
    })
  }, [])

  if (loading) return <div style={{padding:20,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Bahcelerim</h2>
        <Link href="/bahce/yeni" style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,textDecoration:'none',fontWeight:500}}>+ Yeni Bahce</Link>
      </div>
      {bahceler.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:20,border:'1px solid #eee'}}>
          <p style={{fontSize:48,margin:'0 0 16px'}}>🌱</p>
          <h3 style={{color:'#444',margin:'0 0 8px'}}>Henuz bahce yok</h3>
          <p style={{color:'#888',margin:'0 0 20px',fontSize:14}}>Ilk bahcenizi ekleyin.</p>
          <Link href="/bahce/yeni" style={{background:'#547136',color:'white',padding:'10px 24px',borderRadius:10,textDecoration:'none'}}>Bahce Ekle</Link>
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:16}}>
          {bahceler.map(b => (
            <Link key={b.id} href={'/bahce/'+b.id} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,display:'block',textDecoration:'none',color:'inherit',boxShadow:'0 1px 3px rgba(0,0,0,0.05)'}}>
              <div style={{height:4,background:'#547136',borderRadius:4,marginBottom:16}} />
              <h3 style={{fontSize:18,fontWeight:'bold',color:'#2f3d22',margin:'0 0 8px'}}>{b.ad}</h3>
              {b.urun_tipi && <span style={{background:'#e8f5e9',color:'#2e7d32',padding:'2px 10px',borderRadius:20,fontSize:12,fontWeight:500}}>{b.urun_tipi}</span>}
              <div style={{marginTop:12,fontSize:13,color:'#888'}}>
                {b.konum && <p style={{margin:'2px 0'}}>📍 {b.konum}</p>}
                {b.alan_m2 && <p style={{margin:'2px 0'}}>📐 {b.alan_m2} m²</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
