'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function EkipPage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [seciliBahce, setSeciliBahce] = useState('')
  const [ekip, setEkip] = useState<any[]>([])
  const [userId, setUserId] = useState('')
  const [loading, setLoading] = useState(true)
  const [davetEmail, setDavetEmail] = useState('')
  const [davetRol, setDavetRol] = useState('izleyici')
  const [gonderiliyor, setGonderiliyor] = useState(false)
  const [mesaj, setMesaj] = useState('')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      const { data: b } = await supabase.from('bahceler').select('id,ad').eq('user_id', data.user.id)
      setBahceler(b || [])
      setLoading(false)
    })
  }, [])

  const ekipYukle = async (bahceId: string) => {
    try {
      const { data } = await createClient().from('bahce_ekip').select('*').eq('bahce_id', bahceId).eq('owner_id', userId)
      setEkip(data || [])
    } catch { setEkip([]) }
  }

  const bahceSecimi = (id: string) => {
    setSeciliBahce(id)
    ekipYukle(id)
  }

  const davetEt = async () => {
    if (!davetEmail || !seciliBahce) { setMesaj('Email ve bahce secimi zorunlu'); return }
    setGonderiliyor(true)
    try {
      await createClient().from('bahce_ekip').insert({
        bahce_id: seciliBahce, owner_id: userId,
        uye_email: davetEmail, rol: davetRol,
      })
      setDavetEmail('')
      setMesaj('✅ Davet gonderildi: ' + davetEmail)
      await ekipYukle(seciliBahce)
    } catch {
      setMesaj('❌ Hata. bahce_ekip tablosu olusturulmali (supabase/ekip.sql)')
    }
    setGonderiliyor(false)
    setTimeout(() => setMesaj(''), 4000)
  }

  const uyeCikar = async (id: string) => {
    if (!confirm('Bu uyeyi cikarmak istediginizden emin misiniz?')) return
    await createClient().from('bahce_ekip').delete().eq('id', id)
    await ekipYukle(seciliBahce)
  }

  const ROL_RENK: any = { izleyici:'#e3f2fd', editor:'#fff8e1', yonetici:'#e8f5e9' }
  const ROL_IKON: any = { izleyici:'👁️', editor:'✏️', yonetici:'⚙️' }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>👥 Ekip Yonetimi</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Bahcelerinizi aile veya iscilerinizle paylasin</p>

      {/* Bahçe seç */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Bahce Secin</h3>
        <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
          {bahceler.map(b=>(
            <button key={b.id} onClick={()=>bahceSecimi(b.id)}
              style={{padding:'10px 18px',borderRadius:10,border:'1px solid',borderColor:seciliBahce===b.id?'#547136':'#ddd',background:seciliBahce===b.id?'#547136':'white',color:seciliBahce===b.id?'white':'#555',cursor:'pointer',fontSize:14,fontWeight:seciliBahce===b.id?600:400}}>
              🌳 {b.ad}
            </button>
          ))}
        </div>
      </div>

      {seciliBahce && (
        <>
          {/* Ekip listesi */}
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Mevcut Ekip ({ekip.length} kisi)</h3>
            {ekip.length === 0 ? (
              <p style={{color:'#888',fontSize:14,textAlign:'center',padding:20}}>Henuz ekip uyesi yok.</p>
            ) : (
              <div style={{display:'flex',flexDirection:'column',gap:8}}>
                {ekip.map(u=>(
                  <div key={u.id} style={{display:'flex',alignItems:'center',gap:12,padding:'12px 14px',borderRadius:12,background:'#fafafa'}}>
                    <div style={{width:40,height:40,background:'#e8f5e9',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18}}>👤</div>
                    <div style={{flex:1}}>
                      <p style={{margin:0,fontWeight:500,fontSize:14}}>{u.uye_email}</p>
                      <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{u.davet_kabul?'✅ Kabul edildi':'⏳ Davet bekleniyor'}</p>
                    </div>
                    <span style={{background:ROL_RENK[u.rol]||'#f5f5f5',color:'#555',padding:'4px 12px',borderRadius:20,fontSize:12,fontWeight:500}}>
                      {ROL_IKON[u.rol]} {u.rol}
                    </span>
                    <button onClick={()=>uyeCikar(u.id)} style={{background:'#ffebee',color:'#c62828',border:'none',borderRadius:8,padding:'8px 12px',cursor:'pointer',fontSize:14}}>🗑️</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Davet et */}
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>➕ Uye Davet Et</h3>
            {mesaj && (
              <div style={{background:mesaj.startsWith('✅')?'#e8f5e9':'#ffebee',border:'1px solid',borderColor:mesaj.startsWith('✅')?'#c8e6c9':'#ffcdd2',borderRadius:10,padding:'10px 14px',marginBottom:12,fontSize:14}}>
                {mesaj}
              </div>
            )}
            <div style={{display:'flex',gap:10,marginBottom:12}}>
              <input value={davetEmail} onChange={e=>setDavetEmail(e.target.value)} placeholder="uye@email.com" type="email"
                style={{flex:1,border:'1px solid #ddd',borderRadius:10,padding:'10px 14px',fontSize:14,outline:'none'}} />
              <select value={davetRol} onChange={e=>setDavetRol(e.target.value)}
                style={{border:'1px solid #ddd',borderRadius:10,padding:'10px 14px',fontSize:14,outline:'none',background:'white',cursor:'pointer'}}>
                <option value="izleyici">👁️ Izleyici</option>
                <option value="editor">✏️ Editor</option>
                <option value="yonetici">⚙️ Yonetici</option>
              </select>
            </div>
            <button onClick={davetEt} disabled={gonderiliyor||!davetEmail}
              style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px 24px',cursor:'pointer',fontSize:14,fontWeight:600,opacity:!davetEmail?0.5:1}}>
              {gonderiliyor ? 'Gonderiliyor...' : '📧 Davet Gonder'}
            </button>
          </div>

          {/* Rol açıklamaları */}
          <div style={{background:'#f8f5e9',border:'1px solid #e8d5a3',borderRadius:14,padding:18}}>
            <h4 style={{margin:'0 0 10px',fontSize:14,fontWeight:600,color:'#795548'}}>Rol Yetkileri</h4>
            {[
              {r:'👁️ Izleyici',a:'Bahceyi ve raporlari gorebilir, degisiklik yapamaz'},
              {r:'✏️ Editor',a:'Bitki ve operasyon ekleyip duzenleyebilir'},
              {r:'⚙️ Yonetici',a:'Tum yetkiler — bahce ayarlarini degistirebilir'},
            ].map(({r,a})=>(
              <div key={r} style={{marginBottom:8}}>
                <span style={{fontWeight:600,fontSize:13}}>{r}</span>
                <span style={{color:'#888',fontSize:13}}> — {a}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
