'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function MarketPage() {
  const [ilanlar, setIlanlar] = useState<any[]>([])
  const [benimIlanlar, setBenimIlanlar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'tum'|'benim'|'yeni'>('tum')
  const [userId, setUserId] = useState('')
  const [form, setForm] = useState({ baslik:'', aciklama:'', fiyat:'', birim:'kg', miktar:'', konum:'', kategori:'sebze', iletisim:'' })
  const [filtre, setFiltre] = useState('hepsi')
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  const yukle = async (uid: string) => {
    const supabase = createClient()
    const { data } = await supabase.from('market_ilanlar').select('*').order('created_at', { ascending: false })
    const tumIlanlar = data || []
    setIlanlar(tumIlanlar)
    setBenimIlanlar(tumIlanlar.filter((i: any) => i.user_id === uid))
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      // Tablo yoksa boş göster
      try { await yukle(data.user.id) } catch {}
      setLoading(false)
    })
  }, [])

  const yayinla = async () => {
    if (!form.baslik || !form.fiyat) { alert('Baslik ve fiyat zorunlu'); return }
    const supabase = createClient()
    try {
      await supabase.from('market_ilanlar').insert({
        user_id: userId,
        baslik: form.baslik, aciklama: form.aciklama,
        fiyat: parseFloat(form.fiyat), birim: form.birim,
        miktar: form.miktar ? parseFloat(form.miktar) : null,
        konum: form.konum, kategori: form.kategori, iletisim: form.iletisim,
        aktif: true,
      })
      setForm({ baslik:'', aciklama:'', fiyat:'', birim:'kg', miktar:'', konum:'', kategori:'sebze', iletisim:'' })
      setTab('benim')
      await yukle(userId)
    } catch {
      alert('Ilan eklenemedi. Supabase market_ilanlar tablosu olusturulmali.')
    }
  }

  const ilanSil = async (id: string) => {
    if (!confirm('Bu ilani silmek istediginizden emin misiniz?')) return
    await createClient().from('market_ilanlar').delete().eq('id', id)
    await yukle(userId)
  }

  const filtrelendi = ilanlar.filter(i => filtre === 'hepsi' || i.kategori === filtre)

  const KAT_RENK: any = { sebze:'#e8f5e9', meyve:'#fce4ec', tahil:'#fff8e1', diger:'#f3e5f5' }
  const KAT_IKON: any = { sebze:'🥦', meyve:'🍎', tahil:'🌾', diger:'📦' }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>🛒 Tarim Marketi</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Urun al, sat, takas et</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:'flex',gap:8,marginBottom:20}}>
        {[{v:'tum',l:'📋 Tum Ilanlar'},{v:'benim',l:'👤 Ilanlarim'},{v:'yeni',l:'+ Ilan Ver'}].map(({v,l})=>(
          <button key={v} onClick={()=>setTab(v as any)}
            style={{padding:'10px 18px',borderRadius:10,border:'none',cursor:'pointer',fontSize:14,fontWeight:tab===v?600:400,background:tab===v?'#547136':'#f0f0f0',color:tab===v?'white':'#555'}}>
            {l}
          </button>
        ))}
      </div>

      {/* TÜM İLANLAR */}
      {tab === 'tum' && (
        <div>
          <div style={{display:'flex',gap:8,marginBottom:16,flexWrap:'wrap'}}>
            {['hepsi','sebze','meyve','tahil','diger'].map(k=>(
              <button key={k} onClick={()=>setFiltre(k)}
                style={{padding:'7px 16px',borderRadius:20,border:'none',cursor:'pointer',fontSize:13,background:filtre===k?'#2f3d22':'#f0f0f0',color:filtre===k?'white':'#555',textTransform:'capitalize'}}>
                {KAT_IKON[k]||'🛒'} {k}
              </button>
            ))}
          </div>
          {filtrelendi.length === 0 ? (
            <div style={{textAlign:'center',padding:60,background:'white',borderRadius:20,border:'1px solid #eee'}}>
              <p style={{fontSize:48,margin:'0 0 12px'}}>🛒</p>
              <h3 style={{color:'#444',margin:'0 0 8px'}}>Henuz ilan yok</h3>
              <p style={{color:'#888',fontSize:14}}>Ilk ilani siz verin!</p>
              <button onClick={()=>setTab('yeni')} style={{marginTop:16,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 24px',cursor:'pointer',fontSize:14}}>Ilan Ver</button>
            </div>
          ) : (
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:16}}>
              {filtrelendi.map(i=>(
                <div key={i.id} style={{background:'white',borderRadius:16,border:'1px solid #eee',overflow:'hidden',boxShadow:'0 1px 3px rgba(0,0,0,0.06)'}}>
                  <div style={{height:8,background:KAT_RENK[i.kategori]||'#f5f5f5'}} />
                  <div style={{padding:18}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
                      <h3 style={{margin:0,fontSize:16,fontWeight:600,color:'#2f3d22',flex:1}}>{i.baslik}</h3>
                      <span style={{fontSize:20,flexShrink:0,marginLeft:8}}>{KAT_IKON[i.kategori]||'📦'}</span>
                    </div>
                    {i.aciklama && <p style={{color:'#666',fontSize:14,margin:'0 0 10px',lineHeight:1.4}}>{i.aciklama}</p>}
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                      <div>
                        <p style={{fontSize:22,fontWeight:'bold',color:'#2e7d32',margin:0}}>₺{i.fiyat}</p>
                        <p style={{fontSize:12,color:'#888',margin:'2px 0 0'}}>/{i.birim}{i.miktar?' · '+i.miktar+' '+i.birim+' mevcut':''}</p>
                      </div>
                      {i.konum && <span style={{background:'#f5f5f5',color:'#666',padding:'4px 10px',borderRadius:20,fontSize:12}}>📍 {i.konum}</span>}
                    </div>
                    {i.iletisim && (
                      <a href={'tel:'+i.iletisim.replace(/s/g,'')}
                        style={{display:'block',background:'#25D366',color:'white',borderRadius:10,padding:'10px',textAlign:'center',textDecoration:'none',fontSize:14,fontWeight:600}}>
                        📱 İletisim: {i.iletisim}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* BENİM İLANLARIM */}
      {tab === 'benim' && (
        <div>
          {benimIlanlar.length === 0 ? (
            <div style={{textAlign:'center',padding:60,background:'white',borderRadius:20,border:'1px solid #eee'}}>
              <p style={{fontSize:48,margin:'0 0 12px'}}>📋</p>
              <p style={{color:'#888'}}>Henuz ilan vermediniz.</p>
              <button onClick={()=>setTab('yeni')} style={{marginTop:16,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 24px',cursor:'pointer',fontSize:14}}>Ilan Ver</button>
            </div>
          ) : (
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              {benimIlanlar.map(i=>(
                <div key={i.id} style={{background:'white',borderRadius:14,border:'1px solid #eee',padding:16,display:'flex',alignItems:'center',gap:14}}>
                  <span style={{fontSize:28}}>{KAT_IKON[i.kategori]||'📦'}</span>
                  <div style={{flex:1}}>
                    <p style={{margin:0,fontWeight:600,fontSize:15}}>{i.baslik}</p>
                    <p style={{margin:'2px 0 0',fontSize:13,color:'#888'}}>₺{i.fiyat}/{i.birim} {i.konum?'· '+i.konum:''}</p>
                  </div>
                  <span style={{background:i.aktif?'#e8f5e9':'#f5f5f5',color:i.aktif?'#2e7d32':'#888',padding:'4px 12px',borderRadius:20,fontSize:12,fontWeight:500}}>
                    {i.aktif?'✅ Aktif':'⏸️ Pasif'}
                  </span>
                  <button onClick={()=>ilanSil(i.id)} style={{background:'#ffebee',color:'#c62828',border:'none',borderRadius:8,padding:'8px 12px',cursor:'pointer',fontSize:14}}>🗑️</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* YENİ İLAN */}
      {tab === 'yeni' && (
        <div style={{maxWidth:560}}>
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:24}}>
            <h3 style={{margin:'0 0 20px',fontSize:18,fontWeight:600}}>Yeni Ilan Ver</h3>
            <div style={{marginBottom:14}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Baslik *</label>
              <input value={form.baslik} onChange={set('baslik')} placeholder="Ornek: Taze Domates Satiyorum"
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
            <div style={{marginBottom:14}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Aciklama</label>
              <textarea value={form.aciklama} onChange={set('aciklama')} placeholder="Urun hakkinda detaylar..."
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:70,resize:'none'}} />
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12,marginBottom:14}}>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Kategori</label>
                <select value={form.kategori} onChange={set('kategori')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                  <option value="sebze">🥦 Sebze</option>
                  <option value="meyve">🍎 Meyve</option>
                  <option value="tahil">🌾 Tahil</option>
                  <option value="diger">📦 Diger</option>
                </select>
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Fiyat (₺) *</label>
                <input type="number" value={form.fiyat} onChange={set('fiyat')} placeholder="10.00"
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Birim</label>
                <select value={form.birim} onChange={set('birim')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                  {['kg','adet','ton','litre','demet','kasa'].map(b=><option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:14}}>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Mevcut Miktar</label>
                <input type="number" value={form.miktar} onChange={set('miktar')} placeholder="500"
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Konum</label>
                <input value={form.konum} onChange={set('konum')} placeholder="Adana, Seyhan"
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Iletisim (Telefon/WhatsApp)</label>
              <input value={form.iletisim} onChange={set('iletisim')} placeholder="+905321234567"
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
            <button onClick={yayinla}
              style={{width:'100%',background:'#547136',color:'white',border:'none',borderRadius:12,padding:'13px',fontSize:15,fontWeight:600,cursor:'pointer'}}>
              🛒 Ilani Yayinla
            </button>
            <div style={{background:'#fff3e0',border:'1px solid #ffe0b2',borderRadius:10,padding:12,marginTop:12}}>
              <p style={{fontSize:12,color:'#e65100',margin:0}}>
                ⚠️ Marketplace icin Supabase'de <strong>market_ilanlar</strong> tablosu olusturulmali.
                SQL: <code>supabase/market.sql</code> dosyasini calistirin.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
