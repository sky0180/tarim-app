'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams } from 'next/navigation'
import AdBanner from '@/components/ui/AdBanner'
import Link from 'next/link'

export default function CiftciProfilPage() {
  const { id } = useParams()
  const [profil, setProfil] = useState<any>(null)
  const [bahceler, setBahceler] = useState<any[]>([])
  const [bitkiler, setBitkiler] = useState<any[]>([])
  const [ilanlar, setIlanlar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [kendi, setKendi] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    const fetchData = async () => {
      const [p, b, bi, market, user] = await Promise.all([
        supabase.from('profiles').select('id,ad_soyad,sehir,is_pro,created_at').eq('id', id as string).single(),
        supabase.from('bahceler').select('id,ad,urun_tipi,alan_m2,konum').eq('user_id', id as string),
        supabase.from('bitkiler').select('id,ad,durum,foto_url').eq('user_id', id as string).not('foto_url','is',null).limit(6),
        supabase.from('market_ilanlar').select('*').eq('user_id', id as string).eq('aktif', true).limit(4),
        supabase.auth.getUser(),
      ])
      setProfil(p.data)
      setBahceler(b.data || [])
      setBitkiler(bi.data || [])
      setIlanlar(market.data || [])
      setKendi(user.data.user?.id === id)
      setLoading(false)
    }
    fetchData()
  }, [id])

  if (loading) return <div style={{padding:40,color:'#666',textAlign:'center'}}>Yukleniyor...</div>
  if (!profil) return <div style={{padding:40,color:'#c62828',textAlign:'center'}}>Profil bulunamadi.</div>

  const isim = profil.ad_soyad || 'Ciftci'
  const harf = isim[0]?.toUpperCase()

  return (
    <div style={{maxWidth:800,margin:'0 auto',padding:20}}>
      {/* Profil başlığı */}
      <div style={{background:'linear-gradient(135deg,#2f3d22,#547136)',borderRadius:20,padding:28,color:'white',marginBottom:20,position:'relative'}}>
        {kendi && (
          <Link href="/profil" style={{position:'absolute',top:16,right:16,background:'rgba(255,255,255,0.15)',color:'white',borderRadius:8,padding:'6px 14px',textDecoration:'none',fontSize:13}}>
            Duzenle
          </Link>
        )}
        <div style={{display:'flex',alignItems:'center',gap:20}}>
          <div style={{width:72,height:72,background:'rgba(255,255,255,0.2)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,fontWeight:'bold',flexShrink:0}}>
            {harf}
          </div>
          <div>
            <h1 style={{fontSize:24,fontWeight:'bold',margin:'0 0 6px'}}>
              {isim}
              {profil.is_pro && <span style={{fontSize:14,background:'rgba(255,255,255,0.2)',borderRadius:20,padding:'3px 10px',marginLeft:10,fontWeight:500}}>⭐ Pro</span>}
            </h1>
            <p style={{margin:'0 0 4px',opacity:0.8,fontSize:14}}>
              {profil.sehir ? '📍 ' + profil.sehir : ''}
            </p>
            <p style={{margin:0,opacity:0.6,fontSize:13}}>
              {new Date(profil.created_at).toLocaleDateString('tr-TR',{year:'numeric',month:'long'})} tarihinden beri uye
            </p>
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginTop:20}}>
          {[
            {l:'Bahce',v:bahceler.length},
            {l:'Bitki',v:bitkiler.length},
            {l:'Ilan',v:ilanlar.length},
          ].map(s => (
            <div key={s.l} style={{background:'rgba(255,255,255,0.1)',borderRadius:12,padding:'12px',textAlign:'center'}}>
              <p style={{fontWeight:'bold',fontSize:22,margin:'0 0 2px'}}>{s.v}</p>
              <p style={{fontSize:12,opacity:0.7,margin:0}}>{s.l}</p>
            </div>
          ))}
        </div>
      </div>

      <AdBanner slot="0987654321" style={{marginBottom:16}} />

      {/* Bahçeler */}
      {bahceler.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h2 style={{fontSize:18,fontWeight:700,color:'#2f3d22',margin:'0 0 14px'}}>Bahceleri ({bahceler.length})</h2>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:10}}>
            {bahceler.map(b => (
              <div key={b.id} style={{background:'#f8f9fa',borderRadius:12,padding:14}}>
                <p style={{fontWeight:600,fontSize:14,margin:'0 0 4px',color:'#2f3d22'}}>{b.ad}</p>
                {b.urun_tipi && <span style={{background:'#e8f5e9',color:'#2e7d32',fontSize:11,padding:'2px 8px',borderRadius:20}}>{b.urun_tipi}</span>}
                {b.konum && <p style={{fontSize:12,color:'#888',margin:'4px 0 0'}}>📍 {b.konum}</p>}
                {b.alan_m2 && <p style={{fontSize:12,color:'#888',margin:'2px 0 0'}}>📐 {b.alan_m2} m²</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bitki fotoğrafları */}
      {bitkiler.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h2 style={{fontSize:18,fontWeight:700,color:'#2f3d22',margin:'0 0 14px'}}>Fotograf Galerisi</h2>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
            {bitkiler.map(b => (
              <div key={b.id} style={{borderRadius:12,overflow:'hidden',aspectRatio:'1',position:'relative'}}>
                <img src={b.foto_url} alt={b.ad} style={{width:'100%',height:'100%',objectFit:'cover'}} />
                <div style={{position:'absolute',bottom:0,left:0,right:0,background:'rgba(0,0,0,0.5)',padding:'6px 8px'}}>
                  <p style={{color:'white',fontSize:11,margin:0,fontWeight:500}}>{b.ad}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Aktif ilanlar */}
      {ilanlar.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <h2 style={{fontSize:18,fontWeight:700,color:'#2f3d22',margin:'0 0 14px'}}>Aktif Ilanlar</h2>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:10}}>
            {ilanlar.map(i => (
              <div key={i.id} style={{background:'#f8f9fa',borderRadius:12,padding:14,border:'1px solid #eee'}}>
                <p style={{fontWeight:600,fontSize:14,margin:'0 0 4px'}}>{i.baslik}</p>
                <p style={{fontSize:18,fontWeight:'bold',color:'#2e7d32',margin:'4px 0'}}>₺{i.fiyat}/{i.birim}</p>
                {i.iletisim && (
                  <a href={'tel:'+i.iletisim} style={{display:'block',background:'#25D366',color:'white',borderRadius:8,padding:'7px',textAlign:'center',textDecoration:'none',fontSize:13,fontWeight:500,marginTop:8}}>
                    İletisim
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
