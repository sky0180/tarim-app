'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const DURUM: any = {
  saglikli:{l:'Saglikli',c:'#2e7d32',bg:'#e8f5e9'},
  hasta:{l:'Hasta',c:'#c62828',bg:'#ffebee'},
  hasat_bekleniyor:{l:'Hasat Bekliyor',c:'#e65100',bg:'#fff3e0'},
  hasad_edildi:{l:'Hasat Edildi',c:'#666',bg:'#f5f5f5'},
}

export default function BitkilerPage() {
  const [bitkiler, setBitkiler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      supabase.from('bitkiler').select('*,bahceler(ad)').eq('user_id', data.user.id)
        .order('created_at',{ascending:false})
        .then(({ data: d }) => { setBitkiler(d||[]); setLoading(false) })
    })
  }, [])

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  const ozet = { saglikli: bitkiler.filter(b=>b.durum==='saglikli').length, hasta: bitkiler.filter(b=>b.durum==='hasta').length, hasat: bitkiler.filter(b=>b.durum==='hasat_bekleniyor').length }

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Bitkiler</h2>
        <Link href="/bitki/yeni" style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,textDecoration:'none',fontWeight:500}}>+ Yeni Bitki</Link>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12,marginBottom:20}}>
        {[{l:'Saglikli',v:ozet.saglikli,c:'#2e7d32',bg:'#e8f5e9'},{l:'Hasta',v:ozet.hasta,c:'#c62828',bg:'#ffebee'},{l:'Hasat Bekliyor',v:ozet.hasat,c:'#e65100',bg:'#fff3e0'}].map(s=>(
          <div key={s.l} style={{background:s.bg,borderRadius:14,padding:16}}>
            <p style={{fontSize:24,fontWeight:'bold',color:s.c,margin:0}}>{s.v}</p>
            <p style={{fontSize:13,color:'#666',margin:'4px 0 0'}}>{s.l}</p>
          </div>
        ))}
      </div>
      {bitkiler.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:20,border:'1px solid #eee'}}>
          <p style={{fontSize:48,margin:'0 0 16px'}}>🌱</p>
          <p style={{color:'#666'}}>Henuz bitki yok.</p>
        </div>
      ) : (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',overflow:'hidden'}}>
          <table style={{width:'100%',borderCollapse:'collapse'}}>
            <thead><tr style={{background:'#f9f9f9'}}>
              {['Bitki','Tur','Bahce','Ekim','Durum'].map(h=>(
                <th key={h} style={{textAlign:'left',padding:'12px 16px',fontSize:12,color:'#666',fontWeight:600,textTransform:'uppercase'}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {bitkiler.map(b => {
                const d = DURUM[b.durum]||DURUM.saglikli
                return (
                  <tr key={b.id} style={{borderTop:'1px solid #f0f0f0'}}>
                    <td style={{padding:'12px 16px',fontWeight:500}}>{b.ad}</td>
                    <td style={{padding:'12px 16px',color:'#666'}}>{b.tur||'—'}</td>
                    <td style={{padding:'12px 16px',color:'#666'}}>{b.bahceler?.ad||'—'}</td>
                    <td style={{padding:'12px 16px',color:'#666',fontSize:13}}>{b.ekim_tarihi||'—'}</td>
                    <td style={{padding:'12px 16px'}}><span style={{background:d.bg,color:d.c,padding:'2px 10px',borderRadius:20,fontSize:12,fontWeight:500}}>{d.l}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
