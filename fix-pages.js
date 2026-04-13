const fs = require('fs')

// Bahce page - client side
fs.mkdirSync('app/bahce', { recursive: true })
fs.writeFileSync('app/bahce/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function BahcelerPage() {
  const [bahceler, setBahceler] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      supabase.from('bahceler').select('*').eq('user_id', data.user.id)
        .order('created_at', { ascending: false })
        .then(({ data: bahce }) => { setBahceler(bahce || []); setLoading(false) })
    })
  }, [])

  if (loading) return <div style={{padding:40}}>Yukleniyor...</div>

  return (
    <div style={{padding:24}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold'}}>Bahcelerim</h2>
        <Link href="/bahce/yeni" style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,textDecoration:'none'}}>+ Yeni Bahce</Link>
      </div>
      {bahceler.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:48,marginBottom:16}}>🌱</p>
          <p style={{color:'#666'}}>Henuz bahce yok.</p>
          <Link href="/bahce/yeni" style={{display:'inline-block',marginTop:16,background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,textDecoration:'none'}}>Bahce Ekle</Link>
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:16}}>
          {bahceler.map((b: any) => (
            <Link key={b.id} href={'/bahce/'+b.id} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,display:'block',textDecoration:'none',color:'inherit'}}>
              <h3 style={{fontSize:18,fontWeight:'bold',marginBottom:8}}>{b.ad}</h3>
              {b.urun_tipi && <span style={{background:'#e8f5e9',color:'#2e7d32',padding:'2px 10px',borderRadius:20,fontSize:12}}>{b.urun_tipi}</span>}
              {b.konum && <p style={{color:'#666',fontSize:14,marginTop:8}}>📍 {b.konum}</p>}
              {b.alan_m2 && <p style={{color:'#666',fontSize:14}}>📐 {b.alan_m2} m²</p>}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
`, 'utf8')
console.log('bahce/page.tsx OK')

// Bitki page
fs.mkdirSync('app/bitki', { recursive: true })
fs.writeFileSync('app/bitki/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const DURUM: any = {
  saglikli: { label: 'Saglikli', color: '#2e7d32', bg: '#e8f5e9' },
  hasta: { label: 'Hasta', color: '#c62828', bg: '#ffebee' },
  hasat_bekleniyor: { label: 'Hasat Bekliyor', color: '#e65100', bg: '#fff3e0' },
  hasad_edildi: { label: 'Hasat Edildi', color: '#666', bg: '#f5f5f5' },
}

export default function BitkilerPage() {
  const [bitkiler, setBitkiler] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      supabase.from('bitkiler').select('*, bahceler(ad)').eq('user_id', data.user.id)
        .order('created_at', { ascending: false })
        .then(({ data: bitki }) => { setBitkiler(bitki || []); setLoading(false) })
    })
  }, [])

  if (loading) return <div style={{padding:40}}>Yukleniyor...</div>

  return (
    <div style={{padding:24}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold'}}>Bitkiler</h2>
        <Link href="/bitki/yeni" style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,textDecoration:'none'}}>+ Yeni Bitki</Link>
      </div>
      {bitkiler.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:48,marginBottom:16}}>🌱</p>
          <p style={{color:'#666'}}>Henuz bitki yok.</p>
        </div>
      ) : (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',overflow:'hidden'}}>
          <table style={{width:'100%',borderCollapse:'collapse'}}>
            <thead>
              <tr style={{background:'#f9f9f9'}}>
                {['Bitki Adi','Tur','Bahce','Ekim','Durum'].map(h => (
                  <th key={h} style={{textAlign:'left',padding:'12px 16px',fontSize:12,color:'#666',fontWeight:600,textTransform:'uppercase'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bitkiler.map((b: any) => {
                const d = DURUM[b.durum] || DURUM.saglikli
                return (
                  <tr key={b.id} style={{borderTop:'1px solid #f0f0f0'}}>
                    <td style={{padding:'12px 16px',fontWeight:500}}>{b.ad}</td>
                    <td style={{padding:'12px 16px',color:'#666'}}>{b.tur || '—'}</td>
                    <td style={{padding:'12px 16px',color:'#666'}}>{b.bahceler?.ad || '—'}</td>
                    <td style={{padding:'12px 16px',color:'#666'}}>{b.ekim_tarihi || '—'}</td>
                    <td style={{padding:'12px 16px'}}>
                      <span style={{background:d.bg,color:d.color,padding:'2px 10px',borderRadius:20,fontSize:12,fontWeight:500}}>{d.label}</span>
                    </td>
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
`, 'utf8')
console.log('bitki/page.tsx OK')

// Operasyon page
fs.mkdirSync('app/operasyon', { recursive: true })
fs.writeFileSync('app/operasyon/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const TIP: any = { sulama:'💧',ilaclama:'🧪',gübreleme:'🌱',budama:'✂️',hasat:'🌾',diger:'📋' }

export default function OperasyonlarPage() {
  const [ops, setOps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      supabase.from('operasyonlar').select('*, bahceler(ad)').eq('user_id', data.user.id)
        .order('tarih', { ascending: false })
        .then(({ data: op }) => { setOps(op || []); setLoading(false) })
    })
  }, [])

  const tamamla = async (id: string) => {
    const supabase = createClient()
    await supabase.from('operasyonlar').update({ tamamlandi: true }).eq('id', id)
    setOps((prev: any) => prev.map((o: any) => o.id === id ? {...o, tamamlandi: true} : o))
  }

  if (loading) return <div style={{padding:40}}>Yukleniyor...</div>

  const bekleyen = ops.filter((o: any) => !o.tamamlandi)
  const tamamlanan = ops.filter((o: any) => o.tamamlandi)

  return (
    <div style={{padding:24}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold'}}>Operasyonlar</h2>
        <Link href="/operasyon/yeni" style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,textDecoration:'none'}}>+ Yeni</Link>
      </div>
      {bekleyen.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h3 style={{marginBottom:12,color:'#333'}}>Bekleyen ({bekleyen.length})</h3>
          {bekleyen.map((op: any) => (
            <div key={op.id} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid #f0f0f0'}}>
              <span style={{fontSize:20}}>{TIP[op.tip]||'📋'}</span>
              <div style={{flex:1}}>
                <p style={{fontWeight:500,textTransform:'capitalize'}}>{op.tip}</p>
                <p style={{color:'#666',fontSize:13}}>{op.bahceler?.ad} · {op.tarih}</p>
              </div>
              <button onClick={() => tamamla(op.id)} style={{background:'#e8f5e9',color:'#2e7d32',border:'none',padding:'6px 14px',borderRadius:8,cursor:'pointer',fontSize:13}}>Tamamlandi</button>
            </div>
          ))}
        </div>
      )}
      {ops.length === 0 && (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{color:'#666'}}>Henuz operasyon yok.</p>
        </div>
      )}
    </div>
  )
}
`, 'utf8')
console.log('operasyon/page.tsx OK')

// Finans page
fs.mkdirSync('app/finans', { recursive: true })
fs.writeFileSync('app/finans/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function FinansPage() {
  const [harcamalar, setHarcamalar] = useState([])
  const [gelirler, setGelirler] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const uid = data.user.id
      Promise.all([
        supabase.from('harcamalar').select('*').eq('user_id', uid).order('tarih', { ascending: false }),
        supabase.from('gelirler').select('*').eq('user_id', uid).order('tarih', { ascending: false }),
      ]).then(([h, g]) => {
        setHarcamalar(h.data || [])
        setGelirler(g.data || [])
        setLoading(false)
      })
    })
  }, [])

  const toplamH = harcamalar.reduce((s: number, h: any) => s + h.miktar, 0)
  const toplamG = gelirler.reduce((s: number, g: any) => s + g.gelir, 0)

  if (loading) return <div style={{padding:40}}>Yukleniyor...</div>

  return (
    <div style={{padding:24}}>
      <h2 style={{fontSize:28,fontWeight:'bold',marginBottom:24}}>Finanslar</h2>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:16,marginBottom:24}}>
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <p style={{color:'#666',fontSize:13,marginBottom:4}}>Toplam Harcama</p>
          <p style={{fontSize:24,fontWeight:'bold',color:'#c62828'}}>₺{toplamH.toLocaleString('tr-TR')}</p>
        </div>
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <p style={{color:'#666',fontSize:13,marginBottom:4}}>Toplam Gelir</p>
          <p style={{fontSize:24,fontWeight:'bold',color:'#2e7d32'}}>₺{toplamG.toLocaleString('tr-TR')}</p>
        </div>
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <p style={{color:'#666',fontSize:13,marginBottom:4}}>Kar / Zarar</p>
          <p style={{fontSize:24,fontWeight:'bold',color:toplamG-toplamH>=0?'#2e7d32':'#c62828'}}>₺{(toplamG-toplamH).toLocaleString('tr-TR')}</p>
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <h3 style={{marginBottom:12}}>Son Harcamalar</h3>
          {harcamalar.slice(0,8).map((h: any) => (
            <div key={h.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f0f0f0'}}>
              <div><p style={{fontWeight:500}}>{h.aciklama||h.kategori}</p><p style={{color:'#666',fontSize:12}}>{h.tarih}</p></div>
              <p style={{color:'#c62828',fontWeight:'bold'}}>-₺{h.miktar}</p>
            </div>
          ))}
        </div>
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <h3 style={{marginBottom:12}}>Son Gelirler</h3>
          {gelirler.slice(0,8).map((g: any) => (
            <div key={g.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f0f0f0'}}>
              <div><p style={{fontWeight:500}}>{g.urun}</p><p style={{color:'#666',fontSize:12}}>{g.tarih}</p></div>
              <p style={{color:'#2e7d32',fontWeight:'bold'}}>+₺{g.gelir}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
`, 'utf8')
console.log('finans/page.tsx OK')

console.log('\nTUM SAYFALAR DUZELTILDI!')
