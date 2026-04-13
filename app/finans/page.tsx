'use client'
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
