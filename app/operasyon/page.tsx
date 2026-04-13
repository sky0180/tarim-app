'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const TIP: any = {sulama:'💧',ilaclama:'🧪',gübreleme:'🌱',budama:'✂️',hasat:'🌾',diger:'📋'}

export default function OperasyonlarPage() {
  const [ops, setOps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      supabase.from('operasyonlar').select('*,bahceler(ad)').eq('user_id', data.user.id)
        .order('tarih',{ascending:false})
        .then(({ data: d }) => { setOps(d||[]); setLoading(false) })
    })
  }, [])

  const tamamla = async (id:string) => {
    await createClient().from('operasyonlar').update({tamamlandi:true}).eq('id',id)
    setOps(prev => prev.map(o => o.id===id ? {...o,tamamlandi:true} : o))
  }

  const sil = async (id:string) => {
    if (!confirm('Bu operasyonu silmek istediginizden emin misiniz?')) return
    await createClient().from('operasyonlar').delete().eq('id',id)
    setOps(prev => prev.filter(o => o.id!==id))
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>
  const bekleyen = ops.filter(o=>!o.tamamlandi)
  const tamamlanan = ops.filter(o=>o.tamamlandi)

  const OpKart = ({ op }: { op: any }) => (
    <div style={{display:'flex',alignItems:'center',gap:12,padding:'12px',borderRadius:10,background:'#fafafa',marginBottom:8}}>
      <span style={{fontSize:22}}>{TIP[op.tip]||'📋'}</span>
      <div style={{flex:1}}>
        <p style={{margin:0,fontWeight:500,textTransform:'capitalize',fontSize:14}}>{op.tip}</p>
        <p style={{margin:'2px 0 0',fontSize:13,color:'#888'}}>{op.bahceler?.ad} · {op.tarih}{op.maliyet?' · ₺'+op.maliyet:''}</p>
        {op.notlar && <p style={{margin:'2px 0 0',fontSize:12,color:'#aaa'}}>{op.notlar}</p>}
      </div>
      {!op.tamamlandi && (
        <button onClick={()=>tamamla(op.id)} style={{background:'#e8f5e9',color:'#2e7d32',border:'none',padding:'7px 14px',borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:500,whiteSpace:'nowrap'}}>✓ Tamamla</button>
      )}
      {op.tamamlandi && <span style={{fontSize:18}}>✅</span>}
      <button onClick={()=>sil(op.id)} style={{background:'#ffebee',color:'#c62828',border:'none',borderRadius:8,padding:'7px 10px',cursor:'pointer',fontSize:16}}>🗑️</button>
    </div>
  )

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Operasyonlar</h2>
        <Link href="/operasyon/yeni" style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,textDecoration:'none',fontWeight:500}}>+ Yeni</Link>
      </div>
      {ops.length === 0 && (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:20,border:'1px solid #eee'}}>
          <p style={{fontSize:40,margin:'0 0 12px'}}>📋</p>
          <p style={{color:'#666'}}>Henuz operasyon yok.</p>
          <Link href="/operasyon/yeni" style={{display:'inline-block',marginTop:12,background:'#547136',color:'white',padding:'10px 24px',borderRadius:10,textDecoration:'none'}}>Ekle</Link>
        </div>
      )}
      {bekleyen.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h3 style={{margin:'0 0 14px',color:'#333',fontSize:16}}>⏳ Bekleyen ({bekleyen.length})</h3>
          {bekleyen.map(op => <OpKart key={op.id} op={op} />)}
        </div>
      )}
      {tamamlanan.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <h3 style={{margin:'0 0 14px',color:'#666',fontSize:16}}>✅ Tamamlanan ({tamamlanan.length})</h3>
          {tamamlanan.map(op => <OpKart key={op.id} op={op} />)}
        </div>
      )}
    </div>
  )
}
