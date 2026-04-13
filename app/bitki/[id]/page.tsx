'use client'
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
