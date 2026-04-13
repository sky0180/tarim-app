'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null)
  const [kullanicilar, setKullanicilar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [hata, setHata] = useState('')
  const [aktifTab, setAktifTab] = useState('genel')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }

      // Admin kontrolü
      const { data: profil } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
      if (!profil?.is_admin) {
        setHata('Bu sayfaya erisim yetkiniz yok.')
        setLoading(false)
        return
      }

      // İstatistikler
      const [kullanici, bahce, bitki, op, harcama, gelir] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('bahceler').select('id', { count: 'exact' }),
        supabase.from('bitkiler').select('id', { count: 'exact' }),
        supabase.from('operasyonlar').select('id', { count: 'exact' }),
        supabase.from('harcamalar').select('miktar'),
        supabase.from('gelirler').select('gelir'),
      ])

      setKullanicilar(kullanici.data || [])
      setStats({
        kullanici: kullanici.data?.length || 0,
        bahce: bahce.count || 0,
        bitki: bitki.count || 0,
        operasyon: op.count || 0,
        toplamHarcama: (harcama.data || []).reduce((s, h) => s + Number(h.miktar), 0),
        toplamGelir: (gelir.data || []).reduce((s, g) => s + Number(g.gelir), 0),
        proUye: (kullanici.data || []).filter((k: any) => k.is_admin === true || k.is_pro === true).length,
      })
      setLoading(false)
    })
  }, [])

  const proVer = async (uid: string, ver: boolean) => {
    const supabase = createClient()
    await supabase.from('profiles').update({
      is_pro: ver,
      pro_bitis: ver ? new Date(Date.now() + 365*24*60*60*1000).toISOString() : null,
    }).eq('id', uid)
    setKullanicilar(prev => prev.map(k => k.id === uid ? { ...k, is_pro: ver } : k))
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  if (hata) return (
    <div style={{padding:40,textAlign:'center'}}>
      <p style={{fontSize:48,margin:'0 0 12px'}}>🚫</p>
      <h3 style={{color:'#c62828'}}>{hata}</h3>
      <p style={{color:'#888',fontSize:14}}>Admin yetkisi icin Supabase SQL Editor'de:</p>
      <code style={{background:'#f5f5f5',padding:'8px 16px',borderRadius:8,fontSize:13,display:'block',marginTop:8}}>
        UPDATE profiles SET is_admin = true WHERE email = 'sizin@email.com';
      </code>
    </div>
  )

  const TAB_STIL = (aktif: boolean) => ({
    padding:'10px 20px',border:'none',cursor:'pointer',fontSize:14,fontWeight:aktif?700:400,
    background:aktif?'#547136':'#f0f0f0',color:aktif?'white':'#555',borderRadius:10,transition:'all 0.15s'
  })

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:20}}>Admin Paneli</h2>

      <div style={{display:'flex',gap:8,marginBottom:24}}>
        {[{v:'genel',l:'Genel'},{v:'kullanicilar',l:'Kullanicilar'},{v:'sistem',l:'Sistem'}].map(({v,l}) => (
          <button key={v} onClick={() => setAktifTab(v)} style={TAB_STIL(aktifTab===v)}>{l}</button>
        ))}
      </div>

      {aktifTab === 'genel' && stats && (
        <div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:14,marginBottom:24}}>
            {[
              {l:'Kullanici',v:stats.kullanici,i:'👥',bg:'#e3f2fd',c:'#1565c0'},
              {l:'Bahce',v:stats.bahce,i:'🌳',bg:'#e8f5e9',c:'#2e7d32'},
              {l:'Bitki',v:stats.bitki,i:'🌱',bg:'#f3e5f5',c:'#6a1b9a'},
              {l:'Operasyon',v:stats.operasyon,i:'📋',bg:'#fff8e1',c:'#e65100'},
              {l:'Pro Uye',v:stats.proUye,i:'⭐',bg:'#fff8e1',c:'#f57f17'},
              {l:'Platform Geliri',v:'₺'+stats.toplamGelir.toLocaleString('tr-TR'),i:'💰',bg:'#e8f5e9',c:'#2e7d32'},
            ].map(k => (
              <div key={k.l} style={{background:k.bg,borderRadius:14,padding:18}}>
                <p style={{fontSize:26,margin:'0 0 6px'}}>{k.i}</p>
                <p style={{fontSize:20,fontWeight:'bold',color:k.c,margin:'0 0 2px'}}>{k.v}</p>
                <p style={{fontSize:13,color:'#666',margin:0}}>{k.l}</p>
              </div>
            ))}
          </div>

          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:700}}>Son Kayit Olan Kullanicilar</h3>
            {kullanicilar.slice(0,5).map(k => (
              <div key={k.id} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
                <div style={{width:36,height:36,background:'#e8f5e9',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,fontWeight:'bold',color:'#2e7d32',flexShrink:0}}>
                  {k.email?.[0]?.toUpperCase()}
                </div>
                <div style={{flex:1}}>
                  <p style={{margin:0,fontWeight:500,fontSize:14}}>{k.ad_soyad || k.email}</p>
                  <p style={{margin:'1px 0 0',fontSize:12,color:'#888'}}>{k.email}</p>
                </div>
                <span style={{fontSize:12,padding:'3px 10px',borderRadius:20,background:k.is_pro?'#fff8e1':'#f5f5f5',color:k.is_pro?'#f57f17':'#888',fontWeight:k.is_pro?600:400}}>
                  {k.is_pro ? '⭐ Pro' : 'Ucretsiz'}
                </span>
                <span style={{fontSize:12,color:'#aaa'}}>{new Date(k.created_at).toLocaleDateString('tr-TR')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {aktifTab === 'kullanicilar' && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',overflow:'hidden'}}>
          <div style={{padding:'14px 20px',borderBottom:'1px solid #eee',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <h3 style={{margin:0,fontSize:16,fontWeight:700}}>Tum Kullanicilar ({kullanicilar.length})</h3>
          </div>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:14}}>
            <thead><tr style={{background:'#f9f9f9'}}>
              {['E-posta','Ad Soyad','Sehir','Plan','Kayit','Islem'].map(h => (
                <th key={h} style={{textAlign:'left',padding:'11px 16px',fontSize:12,color:'#888',fontWeight:700,textTransform:'uppercase'}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {kullanicilar.map(k => (
                <tr key={k.id} style={{borderTop:'1px solid #f0f0f0'}}>
                  <td style={{padding:'11px 16px',fontWeight:500}}>{k.email}</td>
                  <td style={{padding:'11px 16px',color:'#666'}}>{k.ad_soyad || '—'}</td>
                  <td style={{padding:'11px 16px',color:'#666'}}>{k.sehir || '—'}</td>
                  <td style={{padding:'11px 16px'}}>
                    <span style={{background:k.is_pro?'#fff8e1':'#f5f5f5',color:k.is_pro?'#f57f17':'#888',padding:'3px 10px',borderRadius:20,fontSize:12,fontWeight:k.is_pro?600:400}}>
                      {k.is_pro ? '⭐ Pro' : 'Ucretsiz'}
                    </span>
                  </td>
                  <td style={{padding:'11px 16px',color:'#888',fontSize:12}}>{new Date(k.created_at).toLocaleDateString('tr-TR')}</td>
                  <td style={{padding:'11px 16px'}}>
                    <button onClick={() => proVer(k.id, !k.is_pro)}
                      style={{background:k.is_pro?'#ffebee':'#e8f5e9',color:k.is_pro?'#c62828':'#2e7d32',border:'none',borderRadius:8,padding:'6px 14px',cursor:'pointer',fontSize:12,fontWeight:600}}>
                      {k.is_pro ? 'Pro Al' : 'Pro Ver'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {aktifTab === 'sistem' && (
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:700}}>Sistem Bilgileri</h3>
            {[
              {l:'Framework',v:'Next.js 14 (App Router)'},
              {l:'Veritabani',v:'Supabase (PostgreSQL)'},
              {l:'Auth',v:'Supabase Auth'},
              {l:'Storage',v:'Supabase Storage'},
              {l:'AI',v:'Anthropic Claude API'},
              {l:'Hava Durumu',v:'Open-Meteo (ucretsiz)'},
              {l:'Odeme',v:'iyzico'},
              {l:'WhatsApp',v:'Twilio'},
            ].map(({l,v}) => (
              <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f5f5f5',fontSize:14}}>
                <span style={{color:'#888'}}>{l}</span>
                <span style={{fontWeight:500}}>{v}</span>
              </div>
            ))}
          </div>

          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:700}}>Hizli Islemler</h3>
            <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
              {[
                {l:'Tum Bitkiler',h:'/bitki'},
                {l:'Tum Bahceler',h:'/bahce'},
                {l:'Raporlar',h:'/rapor'},
                {l:'Market',h:'/market'},
              ].map(({l,h}) => (
                <a key={l} href={h} style={{background:'#f0f0f0',color:'#333',padding:'9px 18px',borderRadius:10,textDecoration:'none',fontSize:14,fontWeight:500}}>
                  {l}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
