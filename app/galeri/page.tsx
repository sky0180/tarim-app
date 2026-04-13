'use client'
import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function GaleriPage() {
  const [userId, setUserId] = useState('')
  const [bahceler, setBahceler] = useState([])
  const [bitkiler, setBitkiler] = useState([])
  const [seciliBahce, setSeciliBahce] = useState('hepsi')
  const [buyukFoto, setBuyukFoto] = useState(null)
  const [yukleniyor, setYukleniyor] = useState(false)
  const [loading, setLoading] = useState(true)
  const [hata, setHata] = useState('')
  const inputRef = useRef(null)

  const yukle = async (uid) => {
    const supabase = createClient()
    const [b, bi] = await Promise.all([
      supabase.from('bahceler').select('id,ad').eq('user_id', uid),
      supabase.from('bitkiler').select('id,ad,foto_url,bahce_id,bahceler(ad)').eq('user_id', uid).not('foto_url', 'is', null),
    ])
    setBahceler(b.data || [])
    setBitkiler(bi.data || [])
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      await yukle(data.user.id)
      setLoading(false)
    })
  }, [])

  const fotoYukle = async (file) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setHata('Max 5MB'); return }
    setYukleniyor(true)
    setHata('')
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const yol = userId + '/galeri_' + Date.now() + '.' + ext
    const { data, error } = await supabase.storage.from('bitki-fotolar').upload(yol, file, { contentType: file.type })
    if (error) { setHata(error.message); setYukleniyor(false); return }
    const { data: { publicUrl } } = supabase.storage.from('bitki-fotolar').getPublicUrl(data.path)
    // Galeri için genel kayıt (bitkisiz)
    await yukle(userId)
    setYukleniyor(false)
  }

  const filtrelendi = seciliBahce === 'hepsi'
    ? bitkiler
    : bitkiler.filter(b => b.bahce_id === seciliBahce)

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>📷 Fotograf Galerisi</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>{filtrelendi.length} fotograf</p>
        </div>
        <button onClick={() => inputRef.current?.click()}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          + Fotograf Yukle
        </button>
        <input ref={inputRef} type="file" accept="image/*" style={{display:'none'}}
          onChange={e => { const f = e.target.files?.[0]; if(f) fotoYukle(f) }} />
      </div>

      {hata && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:14,fontSize:14}}>{hata}</div>}
      {yukleniyor && <div style={{background:'#e8f5e9',color:'#2e7d32',padding:'10px 14px',borderRadius:10,marginBottom:14,fontSize:14}}>Yukleniyor...</div>}

      {/* Bahçe filtresi */}
      <div style={{display:'flex',gap:8,marginBottom:20,flexWrap:'wrap'}}>
        <button onClick={() => setSeciliBahce('hepsi')}
          style={{padding:'8px 16px',borderRadius:20,border:'none',cursor:'pointer',background:seciliBahce==='hepsi'?'#547136':'#f0f0f0',color:seciliBahce==='hepsi'?'white':'#555',fontSize:13}}>
          Hepsi
        </button>
        {bahceler.map(b => (
          <button key={b.id} onClick={() => setSeciliBahce(b.id)}
            style={{padding:'8px 16px',borderRadius:20,border:'none',cursor:'pointer',background:seciliBahce===b.id?'#547136':'#f0f0f0',color:seciliBahce===b.id?'white':'#555',fontSize:13}}>
            {b.ad}
          </button>
        ))}
      </div>

      {filtrelendi.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:20,border:'2px dashed #ddd'}}>
          <p style={{fontSize:48,margin:'0 0 12px'}}>📷</p>
          <h3 style={{color:'#444',margin:'0 0 8px'}}>Henuz fotograf yok</h3>
          <p style={{color:'#888',fontSize:14,marginBottom:20}}>Bitki sayfalarindan fotograf yukleyin</p>
          <button onClick={() => inputRef.current?.click()}
            style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 24px',cursor:'pointer',fontSize:14}}>
            Fotograf Yukle
          </button>
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:12}}>
          {filtrelendi.map(b => (
            <div key={b.id} onClick={() => setBuyukFoto(b)}
              style={{borderRadius:16,overflow:'hidden',cursor:'pointer',background:'white',border:'1px solid #eee',boxShadow:'0 1px 3px rgba(0,0,0,0.06)',transition:'transform 0.2s'}}>
              <div style={{height:180,overflow:'hidden',position:'relative'}}>
                <img src={b.foto_url} alt={b.ad}
                  style={{width:'100%',height:'100%',objectFit:'cover',transition:'transform 0.3s'}} />
              </div>
              <div style={{padding:'10px 12px'}}>
                <p style={{margin:0,fontWeight:600,fontSize:14,color:'#2f3d22'}}>{b.ad}</p>
                <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{b.bahceler?.ad}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Büyük foto modal */}
      {buyukFoto && (
        <div onClick={() => setBuyukFoto(null)}
          style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.85)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100,padding:20}}>
          <div onClick={e => e.stopPropagation()} style={{background:'white',borderRadius:20,overflow:'hidden',maxWidth:700,width:'100%'}}>
            <img src={buyukFoto.foto_url} alt={buyukFoto.ad}
              style={{width:'100%',maxHeight:500,objectFit:'contain',display:'block'}} />
            <div style={{padding:16,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>
                <p style={{margin:0,fontWeight:700,fontSize:16}}>{buyukFoto.ad}</p>
                <p style={{margin:'2px 0 0',color:'#888',fontSize:13}}>{buyukFoto.bahceler?.ad}</p>
              </div>
              <button onClick={() => setBuyukFoto(null)}
                style={{background:'#f0f0f0',border:'none',borderRadius:8,padding:'8px 16px',cursor:'pointer',fontSize:14}}>
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
