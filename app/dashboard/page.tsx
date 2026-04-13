'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import WeatherWidget from '@/components/ui/WeatherWidget'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [stats, setStats] = useState({ bahce:0, bitki:0, op:0, hasta:0 })
  const [sonOp, setSonOp] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUser(data.user)
      const uid = data.user.id
      const [b, bi, op, h, sop] = await Promise.all([
        supabase.from('bahceler').select('id',{count:'exact'}).eq('user_id',uid),
        supabase.from('bitkiler').select('id',{count:'exact'}).eq('user_id',uid),
        supabase.from('operasyonlar').select('id',{count:'exact'}).eq('user_id',uid).eq('tamamlandi',false),
        supabase.from('bitkiler').select('id',{count:'exact'}).eq('user_id',uid).eq('durum','hasta'),
        supabase.from('operasyonlar').select('*,bahceler(ad)').eq('user_id',uid).eq('tamamlandi',false).order('tarih').limit(5),
      ])
      setStats({ bahce:b.count||0, bitki:bi.count||0, op:op.count||0, hasta:h.count||0 })
      setSonOp(sop.data||[])
      setLoading(false)
    })
  }, [])

  if (loading) return <div style={{padding:40,fontSize:16,color:'#666'}}>Yukleniyor...</div>

  const OP_IKON: any = {sulama:'💧',ilaclama:'🧪',gübreleme:'🌱',budama:'✂️',hasat:'🌾',diger:'📋'}

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Genel Bakis</h2>
      <p style={{color:'#888',marginBottom:20,fontSize:14}}>Hos geldiniz, {user?.email}</p>

      <WeatherWidget />

      {stats.hasta > 0 && (
        <div style={{background:'#ffebee',border:'1px solid #ffcdd2',borderRadius:14,padding:16,marginBottom:20,display:'flex',alignItems:'center',gap:12}}>
          <span style={{fontSize:24}}>⚠️</span>
          <div style={{flex:1}}>
            <p style={{fontWeight:600,color:'#c62828',margin:0}}>{stats.hasta} hasta bitkiniz var!</p>
            <p style={{color:'#e57373',fontSize:13,margin:'2px 0 0'}}>Hemen kontrol edin.</p>
          </div>
          <Link href="/bitki" style={{background:'#c62828',color:'white',padding:'8px 16px',borderRadius:8,textDecoration:'none',fontSize:13}}>Goruntule</Link>
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:14,marginBottom:24}}>
        {[
          {l:'Bahcelerim',v:stats.bahce,href:'/bahce',i:'🌳',bg:'#e8f5e9'},
          {l:'Bitkiler',v:stats.bitki,href:'/bitki',i:'🌱',bg:'#f3e5f5'},
          {l:'Bekleyen',v:stats.op,href:'/operasyon',i:'📋',bg:'#fff8e1'},
          {l:'Hasta Bitki',v:stats.hasta,href:'/bitki',i:'🔴',bg:'#ffebee'},
        ].map(k => (
          <Link key={k.l} href={k.href} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:18,textDecoration:'none',color:'inherit',boxShadow:'0 1px 4px rgba(0,0,0,0.06)'}}>
            <div style={{width:42,height:42,background:k.bg,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,marginBottom:10}}>{k.i}</div>
            <p style={{fontSize:26,fontWeight:'bold',color:'#1a1a1a',margin:0}}>{k.v}</p>
            <p style={{fontSize:13,color:'#888',margin:'4px 0 0'}}>{k.l}</p>
          </Link>
        ))}
      </div>

      {sonOp.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
            <h3 style={{margin:0,fontSize:16,fontWeight:600}}>Bekleyen Operasyonlar</h3>
            <Link href="/operasyon" style={{color:'#547136',fontSize:13,textDecoration:'none'}}>Tumunu Gor →</Link>
          </div>
          {sonOp.map(op => (
            <div key={op.id} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
              <span style={{fontSize:20}}>{OP_IKON[op.tip]||'📋'}</span>
              <div>
                <p style={{margin:0,fontWeight:500,fontSize:14,textTransform:'capitalize'}}>{op.tip}</p>
                <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{op.bahceler?.ad} · {op.tarih}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:10}}>
        {[
          {href:'/bahce/yeni',l:'+ Bahce Ekle',bg:'#547136'},
          {href:'/bitki/yeni',l:'+ Bitki Ekle',bg:'#2e7d32'},
          {href:'/operasyon/yeni',l:'+ Operasyon',bg:'#795548'},
          {href:'/ai-danisman',l:'✨ AI Danisман',bg:'#6a1b9a'},
        ].map(h => (
          <Link key={h.href} href={h.href} style={{background:h.bg,color:'white',borderRadius:12,padding:'14px 16px',textDecoration:'none',display:'block',fontSize:14,fontWeight:500}}>
            {h.l}
          </Link>
        ))}
      </div>
    </div>
  )
}
