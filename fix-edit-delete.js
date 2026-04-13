const fs = require('fs')

function yaz(yol, icerik) {
  const klasor = yol.split('/').slice(0, -1).join('/')
  if (klasor) fs.mkdirSync(klasor, { recursive: true })
  fs.writeFileSync(yol, icerik, 'utf8')
  console.log('OK:', yol)
}

// ─── BAHCE DETAY - DÜZENLE + SİL ─────────────────────────────────────────────
yaz('app/bahce/[id]/page.tsx', `'use client'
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
`)

// ─── BİTKİ DETAY - DÜZENLE + SİL (güncellendi) ───────────────────────────────
yaz('app/bitki/[id]/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import FotoYukle from '@/components/ui/FotoYukle'

const DURUM: any = {
  saglikli:{l:'Saglikli',c:'#2e7d32',bg:'#e8f5e9',i:'🟢'},
  hasta:{l:'Hasta',c:'#c62828',bg:'#ffebee',i:'🔴'},
  hasat_bekleniyor:{l:'Hasat Bekliyor',c:'#e65100',bg:'#fff3e0',i:'🟡'},
  hasad_edildi:{l:'Hasat Edildi',c:'#666',bg:'#f5f5f5',i:'⚪'},
}

export default function BitkiDetayPage() {
  const { id } = useParams()
  const router = useRouter()
  const [bitki, setBitki] = useState<any>(null)
  const [bahceler, setBahceler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [duzenle, setDuzenle] = useState(false)
  const [silOnay, setSilOnay] = useState(false)
  const [kayit, setKayit] = useState(false)
  const [mesaj, setMesaj] = useState('')
  const [form, setForm] = useState({ bahce_id:'', ad:'', tur:'', ekim_tarihi:'', hasat_tarihi:'', durum:'saglikli', notlar:'' })
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const [b, bah] = await Promise.all([
        supabase.from('bitkiler').select('*,bahceler(ad,id)').eq('id', id as string).single(),
        supabase.from('bahceler').select('id,ad').eq('user_id', data.user.id),
      ])
      if (b.data) {
        setBitki(b.data)
        setForm({ bahce_id:b.data.bahce_id||'', ad:b.data.ad||'', tur:b.data.tur||'', ekim_tarihi:b.data.ekim_tarihi||'', hasat_tarihi:b.data.hasat_tarihi||'', durum:b.data.durum||'saglikli', notlar:b.data.notlar||'' })
      }
      setBahceler(bah.data||[])
      setLoading(false)
    })
  }, [id])

  const kaydet = async () => {
    setKayit(true)
    await createClient().from('bitkiler').update({
      bahce_id: form.bahce_id, ad: form.ad, tur: form.tur||null,
      ekim_tarihi: form.ekim_tarihi||null, hasat_tarihi: form.hasat_tarihi||null,
      durum: form.durum, notlar: form.notlar||null
    }).eq('id', id as string)
    setBitki((prev:any) => ({...prev, ...form}))
    setDuzenle(false)
    setKayit(false)
    setMesaj('Bitki guncellendi!')
    setTimeout(() => setMesaj(''), 3000)
  }

  const sil = async () => {
    await createClient().from('bitkiler').delete().eq('id', id as string)
    router.push('/bitki')
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>
  if (!bitki) return <div style={{padding:40,color:'#666'}}>Bitki bulunamadi.</div>

  const d = DURUM[bitki.durum] || DURUM.saglikli

  return (
    <div style={{maxWidth:620}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24,flexWrap:'wrap'}}>
        <Link href="/bitki" style={{background:'#f0f0f0',padding:'8px 12px',borderRadius:8,textDecoration:'none',color:'#333',fontSize:14}}>← Geri</Link>
        <h2 style={{fontSize:24,fontWeight:'bold',color:'#2f3d22',margin:0,flex:1}}>{bitki.ad}</h2>
        <span style={{background:d.bg,color:d.c,padding:'4px 12px',borderRadius:20,fontSize:13,fontWeight:500}}>{d.i} {d.l}</span>
        <button onClick={()=>setDuzenle(!duzenle)} style={{background:duzenle?'#f0f0f0':'#547136',color:duzenle?'#333':'white',border:'none',borderRadius:10,padding:'8px 16px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          {duzenle ? '✕ Iptal' : '✏️ Duzenle'}
        </button>
        <button onClick={()=>setSilOnay(true)} style={{background:'#ffebee',color:'#c62828',border:'1px solid #ffcdd2',borderRadius:10,padding:'8px 16px',cursor:'pointer',fontSize:14}}>🗑️</button>
      </div>

      {mesaj && <div style={{background:'#e8f5e9',color:'#2e7d32',padding:'12px 16px',borderRadius:12,marginBottom:16,fontSize:14}}>{mesaj}</div>}

      {silOnay && (
        <div style={{background:'#ffebee',border:'1px solid #ffcdd2',borderRadius:14,padding:20,marginBottom:20}}>
          <p style={{color:'#c62828',fontWeight:600,margin:'0 0 12px'}}>⚠️ Bu bitkiyi silmek istediginizden emin misiniz?</p>
          <div style={{display:'flex',gap:10}}>
            <button onClick={sil} style={{background:'#c62828',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontWeight:600}}>Evet, Sil</button>
            <button onClick={()=>setSilOnay(false)} style={{background:'white',border:'1px solid #ddd',borderRadius:10,padding:'10px 20px',cursor:'pointer'}}>Vazgec</button>
          </div>
        </div>
      )}

      <FotoYukle bitkiId={id as string} mevcutUrl={bitki.foto_url} />

      {/* DÜZENLEME FORMU */}
      {duzenle ? (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>Bitkiyi Duzenle</h3>
          <div style={{marginBottom:12}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bahce</label>
            <select value={form.bahce_id} onChange={set('bahce_id')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
              {bahceler.map(b=><option key={b.id} value={b.id}>{b.ad}</option>)}
            </select>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
            {[{k:'ad',l:'Bitki Adi *'},{k:'tur',l:'Tur / Cesit'}].map(({k,l})=>(
              <div key={k}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                <input value={(form as any)[k]} onChange={set(k)} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            ))}
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
            {[{k:'ekim_tarihi',l:'Ekim Tarihi'},{k:'hasat_tarihi',l:'Hasat Tarihi'}].map(({k,l})=>(
              <div key={k}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                <input type="date" value={(form as any)[k]} onChange={set(k)} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            ))}
          </div>
          <div style={{marginBottom:12}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:8}}>Durum</label>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
              {Object.entries(DURUM).map(([val,info]:any)=>(
                <label key={val} style={{display:'flex',alignItems:'center',gap:8,padding:'10px 12px',border:'1px solid',borderColor:form.durum===val?'#547136':'#ddd',borderRadius:10,cursor:'pointer',background:form.durum===val?'#f1f8e9':'white',fontSize:14}}>
                  <input type="radio" name="durum" value={val} checked={form.durum===val} onChange={()=>setForm(f=>({...f,durum:val}))} style={{display:'none'}} />
                  {info.i} {info.l}
                </label>
              ))}
            </div>
          </div>
          <div style={{marginBottom:16}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Notlar</label>
            <textarea value={form.notlar} onChange={set('notlar')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:70,resize:'none'}} />
          </div>
          <button onClick={kaydet} disabled={kayit} style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 24px',fontSize:14,fontWeight:600,cursor:'pointer'}}>
            {kayit ? 'Kaydediliyor...' : '💾 Kaydet'}
          </button>
        </div>
      ) : (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
            {[
              {l:'Bahce',v:bitki.bahceler?.ad||'—'},
              {l:'Tur',v:bitki.tur||'—'},
              {l:'Ekim Tarihi',v:bitki.ekim_tarihi||'—'},
              {l:'Hasat Tarihi',v:bitki.hasat_tarihi||'—'},
            ].map(({l,v})=>(
              <div key={l}>
                <p style={{fontSize:12,color:'#888',margin:'0 0 4px',textTransform:'uppercase'}}>{l}</p>
                <p style={{fontSize:14,fontWeight:500,margin:0}}>{v}</p>
              </div>
            ))}
            {bitki.notlar && <div style={{gridColumn:'span 2'}}>
              <p style={{fontSize:12,color:'#888',margin:'0 0 4px',textTransform:'uppercase'}}>Notlar</p>
              <p style={{fontSize:14,margin:0}}>{bitki.notlar}</p>
            </div>}
          </div>
        </div>
      )}
    </div>
  )
}
`)

// ─── OPERASYON LİSTESİ - SİL EKLENDİ ────────────────────────────────────────
yaz('app/operasyon/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const TIP: any = {sulama:'💧',ilaclama:'🧪',gübreleme:'🌱',budama:'✂️',hasat:'🌾',diger:'📋'}

export default function OperasyonlarPage() {
  const [ops, setOps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      supabase.from('operasyonlar').select('*,bahceler(ad)').eq('user_id', data.user.id)
        .order('tarih',{ascending:false})
        .then(({ data: d }) => { setOps(d||[]); setLoading(false) })
    })
  }, [])

  const tamamla = async (id:string) => {
    await createClient().from('operasyonlar').update({tamamlandi:true}).eq('id',id)
    setOps(prev => prev.map(o => o.id===id ? {...o,tamamlandi:true} : o))
  }

  const sil = async (id:string) => {
    if (!confirm('Bu operasyonu silmek istediginizden emin misiniz?')) return
    await createClient().from('operasyonlar').delete().eq('id',id)
    setOps(prev => prev.filter(o => o.id!==id))
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>
  const bekleyen = ops.filter(o=>!o.tamamlandi)
  const tamamlanan = ops.filter(o=>o.tamamlandi)

  const OpKart = ({ op }: { op: any }) => (
    <div style={{display:'flex',alignItems:'center',gap:12,padding:'12px',borderRadius:10,background:'#fafafa',marginBottom:8}}>
      <span style={{fontSize:22}}>{TIP[op.tip]||'📋'}</span>
      <div style={{flex:1}}>
        <p style={{margin:0,fontWeight:500,textTransform:'capitalize',fontSize:14}}>{op.tip}</p>
        <p style={{margin:'2px 0 0',fontSize:13,color:'#888'}}>{op.bahceler?.ad} · {op.tarih}{op.maliyet?' · ₺'+op.maliyet:''}</p>
        {op.notlar && <p style={{margin:'2px 0 0',fontSize:12,color:'#aaa'}}>{op.notlar}</p>}
      </div>
      {!op.tamamlandi && (
        <button onClick={()=>tamamla(op.id)} style={{background:'#e8f5e9',color:'#2e7d32',border:'none',padding:'7px 14px',borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:500,whiteSpace:'nowrap'}}>✓ Tamamla</button>
      )}
      {op.tamamlandi && <span style={{fontSize:18}}>✅</span>}
      <button onClick={()=>sil(op.id)} style={{background:'#ffebee',color:'#c62828',border:'none',borderRadius:8,padding:'7px 10px',cursor:'pointer',fontSize:16}}>🗑️</button>
    </div>
  )

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Operasyonlar</h2>
        <Link href="/operasyon/yeni" style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,textDecoration:'none',fontWeight:500}}>+ Yeni</Link>
      </div>
      {ops.length === 0 && (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:20,border:'1px solid #eee'}}>
          <p style={{fontSize:40,margin:'0 0 12px'}}>📋</p>
          <p style={{color:'#666'}}>Henuz operasyon yok.</p>
          <Link href="/operasyon/yeni" style={{display:'inline-block',marginTop:12,background:'#547136',color:'white',padding:'10px 24px',borderRadius:10,textDecoration:'none'}}>Ekle</Link>
        </div>
      )}
      {bekleyen.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h3 style={{margin:'0 0 14px',color:'#333',fontSize:16}}>⏳ Bekleyen ({bekleyen.length})</h3>
          {bekleyen.map(op => <OpKart key={op.id} op={op} />)}
        </div>
      )}
      {tamamlanan.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <h3 style={{margin:'0 0 14px',color:'#666',fontSize:16}}>✅ Tamamlanan ({tamamlanan.length})</h3>
          {tamamlanan.map(op => <OpKart key={op.id} op={op} />)}
        </div>
      )}
    </div>
  )
}
`)

// ─── FİNANS - HESAPLAMA DÜZELTİLDİ ─────────────────────────────────────────
yaz('app/finans/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const H_KAT = ['tohum','gübre','ilaç','ekipman','işçilik','diger']
const AYLAR = ['Oca','Sub','Mar','Nis','May','Haz','Tem','Agu','Eyl','Eki','Kas','Ara']

function Grafik({ veri }: { veri: {ay:string,gelir:number,harcama:number}[] }) {
  const max = Math.max(...veri.flatMap(v=>[v.gelir,v.harcama]),1)
  const h = 140
  return (
    <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
      <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>📊 Aylik Gelir / Gider ({new Date().getFullYear()})</h3>
      <div style={{display:'flex',alignItems:'flex-end',gap:4,height:h+24}}>
        {veri.map((v,i) => (
          <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:2}}>
            <div style={{width:'100%',display:'flex',gap:1,alignItems:'flex-end',height:h}}>
              <div title={'Harcama: ₺'+v.harcama.toLocaleString('tr-TR')} style={{flex:1,background:'#ef5350',borderRadius:'3px 3px 0 0',height:Math.max(v.harcama/max*h,v.harcama>0?2:0),opacity:0.85,cursor:'pointer'}} />
              <div title={'Gelir: ₺'+v.gelir.toLocaleString('tr-TR')} style={{flex:1,background:'#43a047',borderRadius:'3px 3px 0 0',height:Math.max(v.gelir/max*h,v.gelir>0?2:0),opacity:0.85,cursor:'pointer'}} />
            </div>
            <p style={{fontSize:9,color:'#888',margin:0,textAlign:'center'}}>{v.ay}</p>
          </div>
        ))}
      </div>
      <div style={{display:'flex',gap:16,marginTop:8,justifyContent:'center'}}>
        <span style={{fontSize:12,color:'#666',display:'flex',alignItems:'center',gap:4}}><span style={{width:12,height:12,background:'#ef5350',borderRadius:2,display:'inline-block'}}/>Harcama</span>
        <span style={{fontSize:12,color:'#666',display:'flex',alignItems:'center',gap:4}}><span style={{width:12,height:12,background:'#43a047',borderRadius:2,display:'inline-block'}}/>Gelir</span>
      </div>
    </div>
  )
}

export default function FinansPage() {
  const [harcamalar, setHarcamalar] = useState<any[]>([])
  const [gelirler, setGelirler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [tip, setTip] = useState<'harcama'|'gelir'>('harcama')
  const [form, setForm] = useState({ kategori:'tohum', miktar:'', urun:'', gelir:'', miktar_kg:'', tarih:new Date().toISOString().split('T')[0], aciklama:'' })
  const [userId, setUserId] = useState('')
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  const yukle = async (uid:string) => {
    const s = createClient()
    const [h, g] = await Promise.all([
      s.from('harcamalar').select('*').eq('user_id', uid).order('tarih',{ascending:false}),
      s.from('gelirler').select('*').eq('user_id', uid).order('tarih',{ascending:false}),
    ])
    setHarcamalar(h.data || [])
    setGelirler(g.data || [])
  }

  useEffect(() => {
    createClient().auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      await yukle(data.user.id)
      setLoading(false)
    })
  }, [])

  const kaydet = async () => {
    const s = createClient()
    if (tip === 'harcama') {
      if (!form.miktar || isNaN(parseFloat(form.miktar))) { alert('Gecerli bir miktar girin'); return }
      await s.from('harcamalar').insert({
        user_id: userId, kategori: form.kategori,
        miktar: parseFloat(form.miktar),
        tarih: form.tarih, aciklama: form.aciklama||null, para_birimi: 'TRY'
      })
    } else {
      if (!form.urun || !form.gelir || isNaN(parseFloat(form.gelir))) { alert('Urun ve gelir zorunlu'); return }
      await s.from('gelirler').insert({
        user_id: userId, urun: form.urun,
        gelir: parseFloat(form.gelir),
        miktar_kg: form.miktar_kg ? parseFloat(form.miktar_kg) : null,
        tarih: form.tarih, aciklama: form.aciklama||null, para_birimi: 'TRY'
      })
    }
    setModal(false)
    setForm({ kategori:'tohum', miktar:'', urun:'', gelir:'', miktar_kg:'', tarih:new Date().toISOString().split('T')[0], aciklama:'' })
    await yukle(userId)
  }

  const hSil = async (id:string) => {
    if (!confirm('Bu kaydı silmek istediginizden emin misiniz?')) return
    await createClient().from('harcamalar').delete().eq('id', id)
    setHarcamalar(prev => prev.filter(h => h.id !== id))
  }

  const gSil = async (id:string) => {
    if (!confirm('Bu kaydı silmek istediginizden emin misiniz?')) return
    await createClient().from('gelirler').delete().eq('id', id)
    setGelirler(prev => prev.filter(g => g.id !== id))
  }

  // Doğru hesaplama
  const toplamH = harcamalar.reduce((s, h) => s + (Number(h.miktar) || 0), 0)
  const toplamG = gelirler.reduce((s, g) => s + (Number(g.gelir) || 0), 0)
  const karZarar = toplamG - toplamH

  // Aylık grafik
  const buYil = new Date().getFullYear()
  const aylikVeri = AYLAR.map((ay, i) => {
    const prefix = buYil + '-' + String(i+1).padStart(2,'0')
    return {
      ay,
      harcama: harcamalar.filter(h=>h.tarih?.startsWith(prefix)).reduce((s,h)=>s+(Number(h.miktar)||0),0),
      gelir: gelirler.filter(g=>g.tarih?.startsWith(prefix)).reduce((s,g)=>s+(Number(g.gelir)||0),0),
    }
  })

  // Kategori dağılımı
  const kategoriler: Record<string,number> = {}
  harcamalar.forEach(h => { kategoriler[h.kategori] = (kategoriler[h.kategori]||0) + (Number(h.miktar)||0) })
  const toplamKat = Object.values(kategoriler).reduce((a,b)=>a+b,0)
  const katRenk: any = {tohum:'#2e7d32',gübre:'#1565c0',ilaç:'#6a1b9a',ekipman:'#e65100',işçilik:'#795548',diger:'#666'}

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Finanslar</h2>
        <button onClick={()=>setModal(true)} style={{background:'#547136',color:'white',padding:'10px 20px',borderRadius:10,border:'none',cursor:'pointer',fontWeight:500,fontSize:14}}>+ Kayit Ekle</button>
      </div>

      {/* ÖZET */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:14,marginBottom:20}}>
        {[
          {l:'Toplam Harcama',v:toplamH,c:'#c62828'},
          {l:'Toplam Gelir',v:toplamG,c:'#2e7d32'},
          {l:'Kar / Zarar',v:karZarar,c:karZarar>=0?'#2e7d32':'#c62828'},
        ].map(k=>(
          <div key={k.l} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:18}}>
            <p style={{color:'#888',fontSize:13,margin:'0 0 6px'}}>{k.l}</p>
            <p style={{fontSize:22,fontWeight:'bold',color:k.c,margin:0}}>
              {k.v<0?'-':''}₺{Math.abs(k.v).toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:2})}
            </p>
          </div>
        ))}
      </div>

      <Grafik veri={aylikVeri} />

      {/* KATEGORİ DAGILIMI */}
      {toplamKat > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Harcama Kategorileri</h3>
          {Object.entries(kategoriler).sort((a,b)=>b[1]-a[1]).map(([kat,miktar])=>{
            const yuzde = toplamKat>0 ? Math.round((miktar/toplamKat)*100) : 0
            return (
              <div key={kat} style={{marginBottom:10}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:4,fontSize:14}}>
                  <span style={{textTransform:'capitalize'}}>{kat}</span>
                  <span style={{color:'#888'}}>₺{miktar.toLocaleString('tr-TR')} ({yuzde}%)</span>
                </div>
                <div style={{height:8,background:'#f0f0f0',borderRadius:4,overflow:'hidden'}}>
                  <div style={{height:'100%',width:yuzde+'%',background:katRenk[kat]||'#547136',borderRadius:4,transition:'width 0.3s'}} />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* LİSTELER */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Son Harcamalar</h3>
          {harcamalar.length===0 ? <p style={{color:'#888',fontSize:14,textAlign:'center',padding:16}}>Kayit yok.</p> :
            harcamalar.slice(0,10).map(h=>(
              <div key={h.id} style={{display:'flex',alignItems:'center',padding:'9px 0',borderBottom:'1px solid #f5f5f5',gap:8}}>
                <div style={{flex:1}}>
                  <p style={{margin:0,fontWeight:500,fontSize:14}}>{h.aciklama||h.kategori}</p>
                  <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{h.kategori} · {h.tarih}</p>
                </div>
                <p style={{color:'#c62828',fontWeight:'bold',margin:0,fontSize:14,whiteSpace:'nowrap'}}>-₺{Number(h.miktar).toLocaleString('tr-TR')}</p>
                <button onClick={()=>hSil(h.id)} style={{background:'none',border:'none',cursor:'pointer',fontSize:16,color:'#f87171',padding:'0 2px'}}>🗑️</button>
              </div>
            ))
          }
        </div>
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
          <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Son Gelirler</h3>
          {gelirler.length===0 ? <p style={{color:'#888',fontSize:14,textAlign:'center',padding:16}}>Kayit yok.</p> :
            gelirler.slice(0,10).map(g=>(
              <div key={g.id} style={{display:'flex',alignItems:'center',padding:'9px 0',borderBottom:'1px solid #f5f5f5',gap:8}}>
                <div style={{flex:1}}>
                  <p style={{margin:0,fontWeight:500,fontSize:14}}>{g.urun}</p>
                  <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{g.miktar_kg?g.miktar_kg+'kg · ':''}{g.tarih}</p>
                </div>
                <p style={{color:'#2e7d32',fontWeight:'bold',margin:0,fontSize:14,whiteSpace:'nowrap'}}>+₺{Number(g.gelir).toLocaleString('tr-TR')}</p>
                <button onClick={()=>gSil(g.id)} style={{background:'none',border:'none',cursor:'pointer',fontSize:16,color:'#f87171',padding:'0 2px'}}>🗑️</button>
              </div>
            ))
          }
        </div>
      </div>

      {/* MODAL */}
      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:420,maxHeight:'90vh',overflowY:'auto'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Yeni Kayit</h3>
              <button onClick={()=>setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666',lineHeight:1}}>✕</button>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:16}}>
              {(['harcama','gelir'] as const).map(t=>(
                <button key={t} onClick={()=>setTip(t)} style={{padding:'10px',borderRadius:10,border:'1px solid',borderColor:tip===t?'#547136':'#ddd',background:tip===t?'#f1f8e9':'white',cursor:'pointer',fontWeight:tip===t?600:400,fontSize:14}}>
                  {t==='harcama'?'💸 Harcama':'💰 Gelir'}
                </button>
              ))}
            </div>
            {tip==='harcama' ? (
              <>
                <div style={{marginBottom:12}}>
                  <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Kategori</label>
                  <select value={form.kategori} onChange={set('kategori')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                    {H_KAT.map(k=><option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
                <div style={{marginBottom:12}}>
                  <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Miktar (₺) *</label>
                  <input type="number" value={form.miktar} onChange={set('miktar')} placeholder="0.00" min="0" step="0.01"
                    style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                </div>
              </>
            ) : (
              <>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
                  <div>
                    <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Urun *</label>
                    <input value={form.urun} onChange={set('urun')} placeholder="Domates"
                      style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                  </div>
                  <div>
                    <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Miktar (kg)</label>
                    <input type="number" value={form.miktar_kg} onChange={set('miktar_kg')} placeholder="100" min="0"
                      style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                  </div>
                </div>
                <div style={{marginBottom:12}}>
                  <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Gelir (₺) *</label>
                  <input type="number" value={form.gelir} onChange={set('gelir')} placeholder="0.00" min="0" step="0.01"
                    style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                </div>
              </>
            )}
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Tarih</label>
              <input type="date" value={form.tarih} onChange={set('tarih')}
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Aciklama</label>
              <input value={form.aciklama} onChange={set('aciklama')} placeholder="Isteğe bagli..."
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
            <div style={{display:'flex',gap:12}}>
              <button onClick={()=>setModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>Iptal</button>
              <button onClick={kaydet} style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
`)

console.log('\n✅ TAMAMLANDI!')
console.log('Eklenenler:')
console.log('  - Bahce detay: Duzenle + Sil + Operasyon sil + Bitki sil')
console.log('  - Bitki detay: Duzenle + Sil (inline form)')
console.log('  - Operasyon listesi: Sil butonu her kaydda')
console.log('  - Finans: Hesaplama duzeltildi + Harcama/Gelir sil')
console.log('\nSimdi:')
console.log('  rmdir /s /q .next')
console.log('  npm run dev')
