'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'

const URUNLER = ['Domates','Biber','Patlican','Salatalik','Elma','Armut','Portakal','Limon','Uzum','Zeytin','Bugday','Misir','Pamuk','Diger']
const OP_IKON: any = {sulama:'💧',ilaclama:'🧪',gübreleme:'🌱',budama:'✂️',hasat:'🌾',diger:'📋'}
const DURUM: any = {saglikli:'🟢',hasta:'🔴',hasat_bekleniyor:'🟡',hasad_edildi:'⚪'}

export default function BahceDetayPage() {
  const { id } = useParams()
  const router = useRouter()
  const [bahce, setBahce] = useState<any>(null)
  const [bitkiler, setBitkiler] = useState<any[]>([])
  const [ops, setOps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [duzenle, setDuzenle] = useState(false)
  const [silOnay, setSilOnay] = useState(false)
  const [kayit, setKayit] = useState(false)
  const [form, setForm] = useState({ ad:'', konum:'', alan_m2:'', urun_tipi:'', notlar:'' })
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  const yukle = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { window.location.href = '/auth/login'; return }
    const [b, bi, op] = await Promise.all([
      supabase.from('bahceler').select('*').eq('id', id as string).single(),
      supabase.from('bitkiler').select('*').eq('bahce_id', id).order('created_at',{ascending:false}),
      supabase.from('operasyonlar').select('*').eq('bahce_id', id).order('tarih',{ascending:false}).limit(10),
    ])
    if (b.data) {
      setBahce(b.data)
      setForm({ ad:b.data.ad||'', konum:b.data.konum||'', alan_m2:b.data.alan_m2?String(b.data.alan_m2):'', urun_tipi:b.data.urun_tipi||'', notlar:b.data.notlar||'' })
    }
    setBitkiler(bi.data||[])
    setOps(op.data||[])
    setLoading(false)
  }

  useEffect(() => { yukle() }, [id])

  const kaydet = async () => {
    setKayit(true)
    await createClient().from('bahceler').update({
      ad: form.ad, konum: form.konum||null,
      alan_m2: form.alan_m2 ? parseFloat(form.alan_m2) : null,
      urun_tipi: form.urun_tipi||null, notlar: form.notlar||null
    }).eq('id', id as string)
    setDuzenle(false)
    setKayit(false)
    await yukle()
  }

  const sil = async () => {
    await createClient().from('bahceler').delete().eq('id', id as string)
    router.push('/bahce')
  }

  const opTamamla = async (opId:string) => {
    await createClient().from('operasyonlar').update({tamamlandi:true}).eq('id', opId)
    setOps(prev => prev.map(o => o.id===opId ? {...o,tamamlandi:true} : o))
  }

  const opSil = async (opId:string) => {
    if (!confirm('Bu operasyonu silmek istediginizden emin misiniz?')) return
    await createClient().from('operasyonlar').delete().eq('id', opId)
    setOps(prev => prev.filter(o => o.id!==opId))
  }

  const bitkiSil = async (bitkiId:string) => {
    if (!confirm('Bu bitkiyi silmek istediginizden emin misiniz?')) return
    await createClient().from('bitkiler').delete().eq('id', bitkiId)
    setBitkiler(prev => prev.filter(b => b.id!==bitkiId))
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>
  if (!bahce) return <div style={{padding:40,color:'#666'}}>Bahce bulunamadi.</div>

  return (
    <div>
      {/* BASLIK */}
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24,flexWrap:'wrap'}}>
        <Link href="/bahce" style={{background:'#f0f0f0',padding:'8px 12px',borderRadius:8,textDecoration:'none',color:'#333',fontSize:14}}>← Geri</Link>
        <h2 style={{fontSize:26,fontWeight:'bold',color:'#2f3d22',margin:0,flex:1}}>{bahce.ad}</h2>
        {bahce.urun_tipi && <span style={{background:'#e8f5e9',color:'#2e7d32',padding:'4px 12px',borderRadius:20,fontSize:13}}>{bahce.urun_tipi}</span>}
        <button onClick={()=>setDuzenle(!duzenle)} style={{background:duzenle?'#f0f0f0':'#547136',color:duzenle?'#333':'white',border:'none',borderRadius:10,padding:'8px 16px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          {duzenle ? '✕ Iptal' : '✏️ Duzenle'}
        </button>
        <button onClick={()=>setSilOnay(true)} style={{background:'#ffebee',color:'#c62828',border:'1px solid #ffcdd2',borderRadius:10,padding:'8px 16px',cursor:'pointer',fontSize:14}}>
          🗑️ Sil
        </button>
      </div>

      {/* SİL ONAY */}
      {silOnay && (
        <div style={{background:'#ffebee',border:'1px solid #ffcdd2',borderRadius:14,padding:20,marginBottom:20}}>
          <p style={{color:'#c62828',fontWeight:600,margin:'0 0 12px'}}>⚠️ Bu bahceyi silmek istediginizden emin misiniz? Tum bitkiler ve operasyonlar da silinecek!</p>
          <div style={{display:'flex',gap:10}}>
            <button onClick={sil} style={{background:'#c62828',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontWeight:600}}>Evet, Sil</button>
            <button onClick={()=>setSilOnay(false)} style={{background:'white',border:'1px solid #ddd',borderRadius:10,padding:'10px 20px',cursor:'pointer'}}>Vazgec</button>
          </div>
        </div>
      )}

      {/* DÜZENLEME FORMU */}
      {duzenle && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #ddd',padding:20,marginBottom:20}}>
          <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Bahceyi Duzenle</h3>
          <div style={{marginBottom:12}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bahce Adi *</label>
            <input value={form.ad} onChange={set('ad')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
            <div>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Urun Tipi</label>
              <select value={form.urun_tipi} onChange={set('urun_tipi')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                <option value="">Secin</option>
                {URUNLER.map(u=><option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Alan (m2)</label>
              <input type="number" value={form.alan_m2} onChange={set('alan_m2')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
          </div>
          <div style={{marginBottom:12}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Konum</label>
            <input value={form.konum} onChange={set('konum')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>
          <div style={{marginBottom:16}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Notlar</label>
            <textarea value={form.notlar} onChange={set('notlar')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:70,resize:'none'}} />
          </div>
          <button onClick={kaydet} disabled={kayit} style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 24px',fontSize:14,fontWeight:600,cursor:'pointer'}}>
            {kayit ? 'Kaydediliyor...' : '💾 Kaydet'}
          </button>
        </div>
      )}

      {/* BİLGİLER */}
      {!duzenle && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:20,display:'flex',gap:24,flexWrap:'wrap'}}>
          {bahce.konum && <div><p style={{fontSize:12,color:'#888',margin:'0 0 2px'}}>KONUM</p><p style={{fontWeight:500,margin:0}}>📍 {bahce.konum}</p></div>}
          {bahce.alan_m2 && <div><p style={{fontSize:12,color:'#888',margin:'0 0 2px'}}>ALAN</p><p style={{fontWeight:500,margin:0}}>📐 {bahce.alan_m2} m²</p></div>}
          {bahce.notlar && <div><p style={{fontSize:12,color:'#888',margin:'0 0 2px'}}>NOTLAR</p><p style={{fontWeight:500,margin:0}}>{bahce.notlar}</p></div>}
          {bahce.qr_kod && <div><p style={{fontSize:12,color:'#888',margin:'0 0 2px'}}>QR KOD</p><Link href="/qr" style={{color:'#547136',fontSize:13}}>Goruntule →</Link></div>}
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
        {/* BİTKİLER */}
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <h3 style={{margin:0,fontSize:16,fontWeight:600}}>🌱 Bitkiler ({bitkiler.length})</h3>
            <Link href={'/bitki/yeni?bahce='+id} style={{background:'#547136',color:'white',padding:'6px 14px',borderRadius:8,textDecoration:'none',fontSize:13}}>+ Ekle</Link>
          </div>
          {bitkiler.length === 0 ? <p style={{color:'#888',fontSize:14,textAlign:'center',padding:20}}>Henuz bitki yok.</p> :
            bitkiler.map(b => (
              <div key={b.id} style={{display:'flex',alignItems:'center',gap:8,padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
                <span style={{fontSize:16}}>{DURUM[b.durum]||'🟢'}</span>
                <div style={{flex:1}}>
                  <p style={{margin:0,fontWeight:500,fontSize:14}}>{b.ad}</p>
                  {b.tur && <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{b.tur}</p>}
                </div>
                <Link href={'/bitki/'+b.id} style={{color:'#547136',fontSize:12,textDecoration:'none'}}>Detay</Link>
                <button onClick={()=>bitkiSil(b.id)} style={{background:'none',border:'none',cursor:'pointer',fontSize:16,color:'#f87171',padding:'0 4px'}}>🗑️</button>
              </div>
            ))
          }
        </div>

        {/* OPERASYONLAR */}
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <h3 style={{margin:0,fontSize:16,fontWeight:600}}>📋 Operasyonlar</h3>
            <Link href={'/operasyon/yeni?bahce='+id} style={{background:'#547136',color:'white',padding:'6px 14px',borderRadius:8,textDecoration:'none',fontSize:13}}>+ Ekle</Link>
          </div>
          {ops.length === 0 ? <p style={{color:'#888',fontSize:14,textAlign:'center',padding:20}}>Henuz operasyon yok.</p> :
            ops.map(op => (
              <div key={op.id} style={{display:'flex',alignItems:'center',gap:8,padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
                <span style={{fontSize:18}}>{OP_IKON[op.tip]||'📋'}</span>
                <div style={{flex:1}}>
                  <p style={{margin:0,fontWeight:500,fontSize:14,textTransform:'capitalize'}}>{op.tip}</p>
                  <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{op.tarih}{op.maliyet?' · ₺'+op.maliyet:''}</p>
                </div>
                {!op.tamamlandi && (
                  <button onClick={()=>opTamamla(op.id)} style={{background:'#e8f5e9',color:'#2e7d32',border:'none',borderRadius:6,padding:'4px 10px',cursor:'pointer',fontSize:12}}>✓</button>
                )}
                {op.tamamlandi && <span style={{fontSize:16}}>✅</span>}
                <button onClick={()=>opSil(op.id)} style={{background:'none',border:'none',cursor:'pointer',fontSize:16,color:'#f87171',padding:'0 4px'}}>🗑️</button>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}
