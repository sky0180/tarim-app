'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function GorevPage() {
  const [userId, setUserId] = useState('')
  const [bahceler, setBahceler] = useState<any[]>([])
  const [gorevler, setGorevler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ baslik:'', aciklama:'', bahce_id:'', oncelik:'orta', son_tarih:'', atanan_email:'' })
  const [filtre, setFiltre] = useState<'hepsi'|'bekleyen'|'tamamlanan'>('bekleyen')
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  const yukle = async (uid: string) => {
    // Görevleri operasyonlar tablosunu genişleterek simüle ediyoruz
    const supabase = createClient()
    const { data: ops } = await supabase
      .from('operasyonlar')
      .select('*,bahceler(ad)')
      .eq('user_id', uid)
      .order('tarih')
    setGorevler(ops || [])
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      const { data: b } = await supabase.from('bahceler').select('id,ad').eq('user_id', data.user.id)
      setBahceler(b || [])
      await yukle(data.user.id)
      setLoading(false)
    })
  }, [])

  const gorevEkle = async () => {
    if (!form.baslik || !form.bahce_id) { alert('Baslik ve bahce zorunlu'); return }
    const supabase = createClient()
    await supabase.from('operasyonlar').insert({
      user_id: userId, bahce_id: form.bahce_id,
      tip: 'diger', tarih: form.son_tarih || new Date().toISOString().split('T')[0],
      notlar: (form.aciklama ? form.aciklama + ' | ' : '') + form.baslik + (form.atanan_email?' | Atanan: '+form.atanan_email:''),
      tamamlandi: false,
    })
    setModal(false)
    setForm({ baslik:'', aciklama:'', bahce_id:'', oncelik:'orta', son_tarih:'', atanan_email:'' })
    await yukle(userId)
  }

  const tamamla = async (id: string) => {
    await createClient().from('operasyonlar').update({ tamamlandi: true }).eq('id', id)
    setGorevler(prev => prev.map(g => g.id===id ? {...g,tamamlandi:true} : g))
  }

  const sil = async (id: string) => {
    if (!confirm('Bu gorevi silmek istediginizden emin misiniz?')) return
    await createClient().from('operasyonlar').delete().eq('id', id)
    setGorevler(prev => prev.filter(g => g.id!==id))
  }

  const filtrelendi = gorevler.filter(g =>
    filtre === 'hepsi' ? true : filtre === 'bekleyen' ? !g.tamamlandi : g.tamamlandi
  )

  const bugun = new Date().toISOString().split('T')[0]
  const ONCELIK_RENK: any = { yuksek:'#ffebee', orta:'#fff8e1', dusuk:'#e8f5e9' }
  const ONCELIK_IKON: any = { yuksek:'🔴', orta:'🟡', dusuk:'🟢' }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>✅ Görev Yönetimi</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Operasyonları görev olarak takip edin</p>
        </div>
        <button onClick={()=>setModal(true)}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          + Yeni Görev
        </button>
      </div>

      {/* İstatistikler */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:20}}>
        {[
          {l:'Toplam',v:gorevler.length,bg:'#f5f5f5',c:'#333'},
          {l:'Bekleyen',v:gorevler.filter(g=>!g.tamamlandi).length,bg:'#fff8e1',c:'#e65100'},
          {l:'Tamamlanan',v:gorevler.filter(g=>g.tamamlandi).length,bg:'#e8f5e9',c:'#2e7d32'},
        ].map(k=>(
          <div key={k.l} style={{background:k.bg,borderRadius:14,padding:16,textAlign:'center'}}>
            <p style={{fontSize:28,fontWeight:'bold',color:k.c,margin:'0 0 4px'}}>{k.v}</p>
            <p style={{fontSize:13,color:'#666',margin:0}}>{k.l}</p>
          </div>
        ))}
      </div>

      {/* Filtreler */}
      <div style={{display:'flex',gap:8,marginBottom:16}}>
        {[{v:'bekleyen',l:'⏳ Bekleyen'},{v:'tamamlanan',l:'✅ Tamamlanan'},{v:'hepsi',l:'📋 Hepsi'}].map(({v,l})=>(
          <button key={v} onClick={()=>setFiltre(v as any)}
            style={{padding:'8px 16px',borderRadius:10,border:'none',cursor:'pointer',fontSize:13,background:filtre===v?'#547136':'#f0f0f0',color:filtre===v?'white':'#555',fontWeight:filtre===v?600:400}}>
            {l}
          </button>
        ))}
      </div>

      {/* Görev listesi */}
      {filtrelendi.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:40,margin:'0 0 12px'}}>✅</p>
          <p style={{color:'#888'}}>Bu kategoride görev yok.</p>
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {filtrelendi.map(g=>{
            const gecikti = !g.tamamlandi && g.tarih < bugun
            return (
              <div key={g.id} style={{background:'white',borderRadius:14,border:'1px solid',borderColor:gecikti?'#ffcdd2':'#eee',padding:16,display:'flex',alignItems:'center',gap:12}}>
                <div style={{flex:1}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4}}>
                    <p style={{margin:0,fontWeight:600,fontSize:15,textDecoration:g.tamamlandi?'line-through':'none',color:g.tamamlandi?'#aaa':'#2f3d22'}}>{g.notlar?.split(' | ')[0]||g.tip}</p>
                    {gecikti && <span style={{background:'#ffebee',color:'#c62828',fontSize:11,padding:'2px 8px',borderRadius:10,fontWeight:600}}>GECİKTİ</span>}
                  </div>
                  <p style={{margin:0,fontSize:13,color:'#888'}}>
                    📅 {g.tarih} · 🌳 {g.bahceler?.ad}
                  </p>
                  {g.notlar?.includes('Atanan:') && (
                    <p style={{margin:'4px 0 0',fontSize:12,color:'#888'}}>
                      👤 {g.notlar.split('Atanan: ')[1]}
                    </p>
                  )}
                </div>
                <div style={{display:'flex',gap:8,flexShrink:0}}>
                  {!g.tamamlandi && (
                    <button onClick={()=>tamamla(g.id)} style={{background:'#e8f5e9',color:'#2e7d32',border:'none',borderRadius:8,padding:'8px 14px',cursor:'pointer',fontSize:13,fontWeight:500}}>✓ Tamamla</button>
                  )}
                  <button onClick={()=>sil(g.id)} style={{background:'#ffebee',color:'#c62828',border:'none',borderRadius:8,padding:'8px 12px',cursor:'pointer',fontSize:14}}>🗑️</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:480}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Yeni Görev</h3>
              <button onClick={()=>setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>✕</button>
            </div>
            {[
              {k:'baslik',l:'Görev Başlığı *',p:'Örn: Domates sulaması',t:'text'},
              {k:'atanan_email',l:'Atanan Kişi (email)',p:'isci@email.com',t:'email'},
              {k:'son_tarih',l:'Son Tarih',p:'',t:'date'},
            ].map(({k,l,p,t})=>(
              <div key={k} style={{marginBottom:12}}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                <input type={t} value={(form as any)[k]} onChange={set(k)} placeholder={p}
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            ))}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bahçe *</label>
                <select value={form.bahce_id} onChange={set('bahce_id')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                  <option value="">Seçin</option>
                  {bahceler.map(b=><option key={b.id} value={b.id}>{b.ad}</option>)}
                </select>
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Öncelik</label>
                <select value={form.oncelik} onChange={set('oncelik')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                  <option value="yuksek">🔴 Yüksek</option>
                  <option value="orta">🟡 Orta</option>
                  <option value="dusuk">🟢 Düşük</option>
                </select>
              </div>
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Açıklama</label>
              <textarea value={form.aciklama} onChange={set('aciklama')} placeholder="Detaylar..."
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:60,resize:'none'}} />
            </div>
            <div style={{display:'flex',gap:12}}>
              <button onClick={()=>setModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>İptal</button>
              <button onClick={gorevEkle} style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>✅ Görev Ekle</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
