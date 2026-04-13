'use client'
import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

type Mesaj = {
  id: string
  user_id: string
  icerik: string
  created_at: string
  profiles?: { ad_soyad: string | null; email: string }
}

type Oda = {
  id: string
  tip: string
  ad: string | null
  karsi_kullanici?: { ad_soyad: string | null; email: string }
  son_mesaj?: string
}

export default function SohbetPage() {
  const [userId, setUserId] = useState('')
  const [odalar, setOdalar] = useState<Oda[]>([])
  const [aktifOda, setAktifOda] = useState<Oda | null>(null)
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([])
  const [yeniMesaj, setYeniMesaj] = useState('')
  const [loading, setLoading] = useState(true)
  const [mesajYukleniyor, setMesajYukleniyor] = useState(false)
  const [yeniSohbet, setYeniSohbet] = useState(false)
  const [hedefEmail, setHedefEmail] = useState('')
  const [aramaYukleniyor, setAramaYukleniyor] = useState(false)
  const [aramaHata, setAramaHata] = useState('')
  const altRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      await odalariYukle(data.user.id)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    altRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mesajlar])

  // Realtime abonelik
  useEffect(() => {
    if (!aktifOda) return
    const kanal = supabase
      .channel('mesajlar_' + aktifOda.id)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_mesajlar',
        filter: 'oda_id=eq.' + aktifOda.id,
      }, async (payload) => {
        const yeni = payload.new as any
        // Gönderen profilini al
        const { data: profil } = await supabase
          .from('profiles').select('ad_soyad,email').eq('id', yeni.user_id).single()
        setMesajlar(prev => [...prev, { ...yeni, profiles: profil }])
      })
      .subscribe()

    return () => { supabase.removeChannel(kanal) }
  }, [aktifOda?.id])

  const odalariYukle = async (uid: string) => {
    try {
      const { data: uyeOdalar } = await supabase
        .from('chat_uyeler').select('oda_id').eq('user_id', uid)
      const odaIds = (uyeOdalar || []).map((u: any) => u.oda_id)
      if (!odaIds.length) return

      const { data: odaListesi } = await supabase
        .from('chat_odalar').select('*').in('id', odaIds)

      // Her oda için karşı kullanıcıyı bul
      const zengin = await Promise.all((odaListesi || []).map(async (oda: any) => {
        const { data: uyeler } = await supabase
          .from('chat_uyeler').select('user_id').eq('oda_id', oda.id)
        const karsi = (uyeler || []).find((u: any) => u.user_id !== uid)
        let karsiProfil = null
        if (karsi) {
          const { data: p } = await supabase.from('profiles').select('ad_soyad,email').eq('id', karsi.user_id).single()
          karsiProfil = p
        }
        const { data: sonM } = await supabase
          .from('chat_mesajlar').select('icerik').eq('oda_id', oda.id).order('created_at', { ascending: false }).limit(1)
        return { ...oda, karsi_kullanici: karsiProfil, son_mesaj: sonM?.[0]?.icerik }
      }))

      setOdalar(zengin)
    } catch {}
  }

  const odaAc = async (oda: Oda) => {
    setAktifOda(oda)
    setMesajYukleniyor(true)
    const { data } = await supabase
      .from('chat_mesajlar')
      .select('*, profiles(ad_soyad, email)')
      .eq('oda_id', oda.id)
      .order('created_at')
    setMesajlar(data || [])
    setMesajYukleniyor(false)
  }

  const mesajGonder = async () => {
    if (!yeniMesaj.trim() || !aktifOda) return
    const icerik = yeniMesaj.trim()
    setYeniMesaj('')
    await supabase.from('chat_mesajlar').insert({
      oda_id: aktifOda.id, user_id: userId, icerik
    })
  }

  const yeniSohbetBaslat = async () => {
    if (!hedefEmail.trim()) return
    setAramaYukleniyor(true)
    setAramaHata('')
    try {
      // Hedef kullanıcıyı bul
      const { data: hedef } = await supabase
        .from('profiles').select('id,ad_soyad,email').eq('email', hedefEmail.trim()).single()

      if (!hedef) { setAramaHata('Bu email ile kayitli kullanici bulunamadi.'); setAramaYukleniyor(false); return }
      if (hedef.id === userId) { setAramaHata('Kendinizle sohbet edemezsiniz.'); setAramaYukleniyor(false); return }

      // Mevcut DM var mı kontrol et
      const { data: benimOdalar } = await supabase.from('chat_uyeler').select('oda_id').eq('user_id', userId)
      const { data: hedefOdalar } = await supabase.from('chat_uyeler').select('oda_id').eq('user_id', hedef.id)
      const benimIdler = (benimOdalar || []).map((u: any) => u.oda_id)
      const hedefIdler = (hedefOdalar || []).map((u: any) => u.oda_id)
      const ortak = benimIdler.filter((id: string) => hedefIdler.includes(id))

      let odaId = ortak[0]
      if (!odaId) {
        // Yeni oda oluştur
        const { data: yeniOda } = await supabase
          .from('chat_odalar').insert({ tip: 'dm' }).select().single()
        odaId = yeniOda.id
        await supabase.from('chat_uyeler').insert([
          { oda_id: odaId, user_id: userId },
          { oda_id: odaId, user_id: hedef.id },
        ])
      }

      setHedefEmail('')
      setYeniSohbet(false)
      await odalariYukle(userId)
      // Oda nesnesini bul ve aç
      const bulunan: Oda = { id: odaId, tip: 'dm', ad: null, karsi_kullanici: hedef }
      odaAc(bulunan)
    } catch (err: any) {
      setAramaHata('Hata olustu: ' + err.message)
    }
    setAramaYukleniyor(false)
  }

  const saatFormatla = (tarih: string) => {
    const d = new Date(tarih)
    return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
  }

  const odaAdi = (oda: Oda) =>
    oda.karsi_kullanici?.ad_soyad || oda.karsi_kullanici?.email || oda.ad || 'Sohbet'

  const odaHarfi = (oda: Oda) =>
    (oda.karsi_kullanici?.ad_soyad || oda.karsi_kullanici?.email || '?')[0].toUpperCase()

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div style={{display:'flex',height:'calc(100vh - 32px)',gap:0,background:'white',borderRadius:20,border:'1px solid #eee',overflow:'hidden'}}>

      {/* SOL: Sohbet listesi */}
      <div style={{width:280,borderRight:'1px solid #f0f0f0',display:'flex',flexDirection:'column',flexShrink:0}}>
        <div style={{padding:'16px 16px 12px',borderBottom:'1px solid #f0f0f0',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <h3 style={{margin:0,fontSize:16,fontWeight:700,color:'#2f3d22'}}>💬 Sohbetler</h3>
          <button onClick={()=>setYeniSohbet(true)}
            style={{background:'#547136',color:'white',border:'none',borderRadius:8,width:30,height:30,cursor:'pointer',fontSize:18,display:'flex',alignItems:'center',justifyContent:'center'}}>+</button>
        </div>

        {/* Yeni sohbet başlat */}
        {yeniSohbet && (
          <div style={{padding:12,borderBottom:'1px solid #f0f0f0',background:'#f8fdf5'}}>
            <p style={{fontSize:12,fontWeight:600,color:'#547136',margin:'0 0 8px'}}>Yeni Sohbet</p>
            <input value={hedefEmail} onChange={e=>setHedefEmail(e.target.value)}
              placeholder="kullanici@email.com"
              onKeyDown={e=>e.key==='Enter'&&yeniSohbetBaslat()}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:8,padding:'8px 10px',fontSize:13,outline:'none',boxSizing:'border-box',marginBottom:6}} />
            {aramaHata && <p style={{fontSize:12,color:'#c62828',margin:'0 0 6px'}}>{aramaHata}</p>}
            <div style={{display:'flex',gap:6}}>
              <button onClick={yeniSohbetBaslat} disabled={aramaYukleniyor||!hedefEmail}
                style={{flex:1,background:'#547136',color:'white',border:'none',borderRadius:8,padding:'7px',cursor:'pointer',fontSize:12,fontWeight:600}}>
                {aramaYukleniyor?'Araniyor...':'Sohbet Baslat'}
              </button>
              <button onClick={()=>{setYeniSohbet(false);setAramaHata('');setHedefEmail('')}}
                style={{background:'#f0f0f0',border:'none',borderRadius:8,padding:'7px 10px',cursor:'pointer',fontSize:12}}>✕</button>
            </div>
          </div>
        )}

        {/* Oda listesi */}
        <div style={{flex:1,overflowY:'auto'}}>
          {odalar.length === 0 ? (
            <div style={{textAlign:'center',padding:30}}>
              <p style={{fontSize:32,margin:'0 0 8px'}}>💬</p>
              <p style={{color:'#888',fontSize:13}}>Henuz sohbet yok.</p>
              <p style={{color:'#aaa',fontSize:12}}>+ butonuna basin</p>
            </div>
          ) : odalar.map(oda=>(
            <div key={oda.id} onClick={()=>odaAc(oda)}
              style={{display:'flex',alignItems:'center',gap:10,padding:'12px 14px',cursor:'pointer',background:aktifOda?.id===oda.id?'#f0f8eb':'transparent',borderBottom:'1px solid #f8f8f8',transition:'background 0.15s'}}>
              <div style={{width:40,height:40,background:'#547136',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:16,fontWeight:'bold',flexShrink:0}}>
                {odaHarfi(oda)}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <p style={{margin:0,fontWeight:600,fontSize:14,color:'#2f3d22'}}>{odaAdi(oda)}</p>
                {oda.son_mesaj && <p style={{margin:'2px 0 0',fontSize:12,color:'#888',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{oda.son_mesaj}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SAĞ: Mesajlar */}
      <div style={{flex:1,display:'flex',flexDirection:'column'}}>
        {!aktifOda ? (
          <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',color:'#888'}}>
            <p style={{fontSize:48,margin:'0 0 12px'}}>💬</p>
            <p style={{fontSize:16,fontWeight:500,color:'#555'}}>Bir sohbet secin</p>
            <p style={{fontSize:14,color:'#aaa'}}>veya + ile yeni sohbet baslatın</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{padding:'14px 20px',borderBottom:'1px solid #f0f0f0',display:'flex',alignItems:'center',gap:12,background:'white'}}>
              <div style={{width:36,height:36,background:'#547136',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:'bold',flexShrink:0}}>
                {odaHarfi(aktifOda)}
              </div>
              <div>
                <p style={{margin:0,fontWeight:700,fontSize:15,color:'#2f3d22'}}>{odaAdi(aktifOda)}</p>
                <p style={{margin:0,fontSize:11,color:'#888'}}>Cevrimici</p>
              </div>
            </div>

            {/* Mesajlar */}
            <div style={{flex:1,overflowY:'auto',padding:'16px 20px',background:'#f8f9fa',display:'flex',flexDirection:'column',gap:8}}>
              {mesajYukleniyor ? (
                <p style={{textAlign:'center',color:'#888',fontSize:14}}>Yukleniyor...</p>
              ) : mesajlar.length === 0 ? (
                <p style={{textAlign:'center',color:'#aaa',fontSize:14,marginTop:40}}>Henuz mesaj yok. Ilk mesaji siz gonderin! 👋</p>
              ) : mesajlar.map(m => {
                const benden = m.user_id === userId
                return (
                  <div key={m.id} style={{display:'flex',justifyContent:benden?'flex-end':'flex-start',alignItems:'flex-end',gap:8}}>
                    {!benden && (
                      <div style={{width:28,height:28,background:'#547136',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:12,fontWeight:'bold',flexShrink:0}}>
                        {(m.profiles?.ad_soyad||m.profiles?.email||'?')[0].toUpperCase()}
                      </div>
                    )}
                    <div style={{maxWidth:'65%'}}>
                      {!benden && <p style={{fontSize:11,color:'#888',margin:'0 0 2px 4px'}}>{m.profiles?.ad_soyad||m.profiles?.email}</p>}
                      <div style={{
                        padding:'10px 14px', borderRadius: benden?'18px 18px 4px 18px':'18px 18px 18px 4px',
                        background: benden?'#547136':'white',
                        color: benden?'white':'#333',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                        fontSize:14, lineHeight:1.5,
                      }}>
                        {m.icerik}
                      </div>
                      <p style={{fontSize:10,color:'#aaa',margin:'3px 4px 0',textAlign:benden?'right':'left'}}>
                        {saatFormatla(m.created_at)}
                      </p>
                    </div>
                  </div>
                )
              })}
              <div ref={altRef} />
            </div>

            {/* Mesaj gönder */}
            <div style={{padding:'12px 16px',borderTop:'1px solid #f0f0f0',display:'flex',gap:10,background:'white'}}>
              <input
                value={yeniMesaj}
                onChange={e=>setYeniMesaj(e.target.value)}
                onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&mesajGonder()}
                placeholder="Mesaj yaz... (Enter ile gonder)"
                style={{flex:1,border:'1px solid #e0e0e0',borderRadius:22,padding:'10px 18px',fontSize:14,outline:'none',background:'#f8f9fa'}}
              />
              <button onClick={mesajGonder} disabled={!yeniMesaj.trim()}
                style={{background:yeniMesaj.trim()?'#547136':'#ccc',color:'white',border:'none',borderRadius:'50%',width:42,height:42,cursor:yeniMesaj.trim()?'pointer':'default',fontSize:18,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,transition:'background 0.2s'}}>
                ➤
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
