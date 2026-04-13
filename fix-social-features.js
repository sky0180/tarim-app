const fs = require('fs')

function yaz(yol, icerik) {
  const klasor = yol.split('/').slice(0, -1).join('/')
  if (klasor) fs.mkdirSync(klasor, { recursive: true })
  fs.writeFileSync(yol, icerik, 'utf8')
  console.log('OK:', yol)
}

// ─── 1. WHATSAPP BİLDİRİM ────────────────────────────────────────────────────
yaz('app/api/whatsapp/route.ts', `import { NextResponse } from 'next/server'

// Twilio veya WhatsApp Business API kullanılır
// Twilio sandbox için: https://console.twilio.com/us1/develop/sms/try-it-out/whatsapp-learn
export async function POST(request: Request) {
  const { telefon, mesaj } = await request.json()

  const accountSid = process.env.TWILIO_ACCOUNT_SID
  const authToken  = process.env.TWILIO_AUTH_TOKEN
  const whatsappFrom = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886' // Twilio sandbox

  if (!accountSid || !authToken) {
    // Demo mod - gerçek API yok
    console.log('WhatsApp Demo:', telefon, mesaj)
    return NextResponse.json({ ok: true, demo: true, mesaj: 'Demo mod - gercek Twilio API key gerekli' })
  }

  const formData = new URLSearchParams({
    From: whatsappFrom,
    To: 'whatsapp:' + telefon,
    Body: mesaj,
  })

  try {
    const res = await fetch(
      \`https://api.twilio.com/2010-04-01/Accounts/\${accountSid}/Messages.json\`,
      {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + Buffer.from(\`\${accountSid}:\${authToken}\`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      }
    )
    const json = await res.json()
    if (!res.ok) throw new Error(json.message)
    return NextResponse.json({ ok: true, sid: json.sid })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
`)

yaz('app/whatsapp/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function WhatsappPage() {
  const [profil, setProfil] = useState<any>(null)
  const [ops, setOps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [gonderiliyor, setGonderiliyor] = useState(false)
  const [sonuc, setSonuc] = useState('')
  const [telefon, setTelefon] = useState('')
  const [ayarlar, setAyarlar] = useState({
    gecikmisBildirim: true,
    hasatBildirim: true,
    hastaBitkiBildirim: true,
    gunlukOzet: false,
  })

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const [p, o] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', data.user.id).single(),
        supabase.from('operasyonlar').select('*,bahceler(ad)').eq('user_id', data.user.id).eq('tamamlandi', false).order('tarih'),
      ])
      setProfil(p.data)
      setTelefon(p.data?.telefon || '')
      setOps(o.data || [])
      setLoading(false)
    })
  }, [])

  const testGonder = async () => {
    if (!telefon) { setSonuc('Lutfen telefon numarasi girin'); return }
    setGonderiliyor(true)
    setSonuc('')
    try {
      const bekleyen = ops.filter(o => new Date(o.tarih) <= new Date()).length
      const mesaj = [
        '🌿 *Akilli Bahce Bildirimi*',
        '',
        bekleyen > 0 ? \`⚠️ \${bekleyen} operasyonunuz bekliyor!\` : '✅ Bekleyen operasyon yok.',
        '',
        ops.slice(0,3).map(o => \`• \${o.tip} — \${o.bahceler?.ad} (\${o.tarih})\`).join('\\n'),
        '',
        'Akilli Bahce uygulamasini acmak icin: localhost:3000',
      ].filter(Boolean).join('\\n')

      const res = await fetch('/api/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefon, mesaj }),
      })
      const json = await res.json()
      if (json.demo) {
        setSonuc('✅ Demo mod: Mesaj loglandı. Gercek gonderim icin Twilio API key ekleyin.')
      } else if (json.ok) {
        setSonuc('✅ WhatsApp mesaji gonderildi!')
      } else {
        setSonuc('❌ Hata: ' + json.error)
      }
    } catch (err: any) {
      setSonuc('❌ ' + err.message)
    }
    setGonderiliyor(false)
  }

  const telefKaydet = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('profiles').update({ telefon }).eq('id', user.id)
    setSonuc('✅ Telefon numarasi kaydedildi!')
    setTimeout(() => setSonuc(''), 3000)
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  const bugun = new Date().toISOString().split('T')[0]
  const gecikmiş = ops.filter(o => o.tarih < bugun)
  const bugunki = ops.filter(o => o.tarih === bugun)
  const yaklasan = ops.filter(o => o.tarih > bugun).slice(0, 3)

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>📱 WhatsApp Bildirimleri</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Operasyon hatirlaticilarini WhatsApp ile alin</p>

      {/* Telefon numarası */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>📞 Telefon Numarasi</h3>
        <div style={{display:'flex',gap:10}}>
          <input value={telefon} onChange={e=>setTelefon(e.target.value)} placeholder="+905XXXXXXXXX"
            style={{flex:1,border:'1px solid #ddd',borderRadius:10,padding:'10px 14px',fontSize:14,outline:'none'}} />
          <button onClick={telefKaydet}
            style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
            Kaydet
          </button>
        </div>
        <p style={{fontSize:12,color:'#888',margin:'8px 0 0'}}>Uluslararasi format: +905321234567</p>
      </div>

      {/* Bildirim ayarları */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>⚙️ Bildirim Ayarlari</h3>
        {[
          {k:'gecikmisBildirim', l:'Gecikmiş operasyon uyarisi', a:'Operasyon tarihi gecince bildirim gonder'},
          {k:'hasatBildirim',    l:'Hasat zamani hatirlaticisi', a:'Hasat tarihinden 3 gun once bildirim gonder'},
          {k:'hastaBitkiBildirim', l:'Hasta bitki uyarisi',     a:'Bitki hasta durumuna geçince bildirim gonder'},
          {k:'gunlukOzet',      l:'Gunluk ozet mesaji',         a:'Her sabah 08:00 gununun operasyonlarini gonder'},
        ].map(({k,l,a})=>(
          <div key={k} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 0',borderBottom:'1px solid #f5f5f5'}}>
            <div>
              <p style={{margin:0,fontWeight:500,fontSize:14}}>{l}</p>
              <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{a}</p>
            </div>
            <div onClick={()=>setAyarlar(prev=>({...prev,[k]:!prev[k as keyof typeof prev]}))}
              style={{width:44,height:24,borderRadius:12,background:(ayarlar as any)[k]?'#547136':'#ddd',cursor:'pointer',position:'relative',transition:'background 0.2s',flexShrink:0}}>
              <div style={{position:'absolute',top:2,left:(ayarlar as any)[k]?20:2,width:20,height:20,borderRadius:'50%',background:'white',transition:'left 0.2s',boxShadow:'0 1px 3px rgba(0,0,0,0.2)'}} />
            </div>
          </div>
        ))}
      </div>

      {/* Test gönder */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>🧪 Test Mesaji Gonder</h3>
        <p style={{color:'#666',fontSize:14,margin:'0 0 14px'}}>Asagidaki ozet WhatsApp'a gonderilecek:</p>
        <div style={{background:'#e8f5e9',borderRadius:12,padding:14,marginBottom:14,fontFamily:'monospace',fontSize:13,lineHeight:1.6}}>
          <p style={{margin:0,fontWeight:'bold'}}>🌿 Akilli Bahce Bildirimi</p>
          {gecikmiş.length>0 && <p style={{margin:'4px 0',color:'#c62828'}}>⚠️ {gecikmiş.length} operasyonunuz gecikti!</p>}
          {bugunki.length>0 && <p style={{margin:'4px 0',color:'#1565c0'}}>📋 Bugun {bugunki.length} operasyon var</p>}
          {yaklasan.map(o=><p key={o.id} style={{margin:'2px 0',color:'#555'}}>• {o.tip} — {o.bahceler?.ad}</p>)}
        </div>
        {sonuc && (
          <div style={{background:sonuc.startsWith('✅')?'#e8f5e9':'#ffebee',border:'1px solid',borderColor:sonuc.startsWith('✅')?'#c8e6c9':'#ffcdd2',borderRadius:10,padding:'10px 14px',marginBottom:12,fontSize:14,color:sonuc.startsWith('✅')?'#2e7d32':'#c62828'}}>
            {sonuc}
          </div>
        )}
        <button onClick={testGonder} disabled={gonderiliyor||!telefon}
          style={{background:'#25D366',color:'white',border:'none',borderRadius:10,padding:'12px 24px',cursor:'pointer',fontSize:15,fontWeight:600,display:'flex',alignItems:'center',gap:10,opacity:!telefon?0.5:1}}>
          <span style={{fontSize:20}}>📱</span>
          {gonderiliyor ? 'Gonderiliyor...' : 'WhatsApp Gonder'}
        </button>
      </div>

      {/* Kurulum rehberi */}
      <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:16,padding:20}}>
        <h3 style={{margin:'0 0 12px',fontSize:16,fontWeight:600,color:'#166534'}}>🔧 Kurulum (Gercek WhatsApp icin)</h3>
        {[
          {n:'1', t:'Twilio hesabi ac', a:'twilio.com\'dan ucretsiz hesap olustur'},
          {n:'2', t:'WhatsApp Sandbox aktive et', a:'Twilio Console > Messaging > WhatsApp Sandbox'},
          {n:'3', t:'.env.local dosyasina ekle', a:'TWILIO_ACCOUNT_SID=ACxxx\\nTWILIO_AUTH_TOKEN=xxx\\nTWILIO_WHATSAPP_FROM=whatsapp:+14155238886'},
          {n:'4', t:'Telefonundan sandbox\'i aktive et', a:'"join [kelime]" mesajini Twilio numarasina gonder'},
        ].map(({n,t,a})=>(
          <div key={n} style={{display:'flex',gap:12,marginBottom:12}}>
            <div style={{width:28,height:28,background:'#166534',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:13,fontWeight:'bold',flexShrink:0}}>{n}</div>
            <div>
              <p style={{margin:0,fontWeight:600,fontSize:14,color:'#166534'}}>{t}</p>
              <p style={{margin:'2px 0 0',fontSize:13,color:'#555',fontFamily:'monospace',whiteSpace:'pre-line'}}>{a}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
`)

// ─── 2. MARKETPLACE ───────────────────────────────────────────────────────────
yaz('app/market/page.tsx', `'use client'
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
                      <a href={'tel:'+i.iletisim.replace(/\s/g,'')}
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
`)

// ─── 3. MARKET SQL ────────────────────────────────────────────────────────────
yaz('supabase/market.sql', `-- Marketplace tablosu
-- Supabase SQL Editor'de calistirin

CREATE TABLE IF NOT EXISTS public.market_ilanlar (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  baslik      text NOT NULL,
  aciklama    text,
  fiyat       numeric(10,2) NOT NULL CHECK (fiyat >= 0),
  birim       text NOT NULL DEFAULT 'kg',
  miktar      numeric(10,2),
  konum       text,
  kategori    text NOT NULL DEFAULT 'diger',
  iletisim    text,
  aktif       boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.market_ilanlar ENABLE ROW LEVEL SECURITY;

-- Herkes ilanları görebilir
CREATE POLICY "Ilanlar herkese acik" ON public.market_ilanlar
  FOR SELECT USING (aktif = true);

-- Kullanici kendi ilanını yonetir
CREATE POLICY "Kendi ilanini yonet" ON public.market_ilanlar
  FOR ALL USING (auth.uid() = user_id);

CREATE INDEX idx_market_kategori ON public.market_ilanlar(kategori);
CREATE INDEX idx_market_user ON public.market_ilanlar(user_id);
`)

// ─── 4. ÇOKLU KULLANICI / EKİP ────────────────────────────────────────────────
yaz('supabase/ekip.sql', `-- Ekip/paylasim tablosu
-- Supabase SQL Editor'de calistirin

CREATE TABLE IF NOT EXISTS public.bahce_ekip (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  bahce_id    uuid NOT NULL REFERENCES public.bahceler(id) ON DELETE CASCADE,
  owner_id    uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  uye_email   text NOT NULL,
  uye_id      uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  rol         text NOT NULL DEFAULT 'izleyici', -- 'izleyici', 'editor', 'yonetici'
  davet_kabul boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE(bahce_id, uye_email)
);

ALTER TABLE public.bahce_ekip ENABLE ROW LEVEL SECURITY;

-- Sahip ekibi yonetir
CREATE POLICY "Sahip ekibi yonetir" ON public.bahce_ekip
  FOR ALL USING (auth.uid() = owner_id);

-- Uye kendi kaydini gorebilir
CREATE POLICY "Uye kendi kaydini gorur" ON public.bahce_ekip
  FOR SELECT USING (auth.uid() = uye_id);
`)

yaz('app/ekip/page.tsx', `'use client'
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
`)

// ─── 5. LAYOUT'LAR ───────────────────────────────────────────────────────────
const layout = `import { Sidebar } from '@/components/layout/Sidebar'
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'auto', background: '#f8f7f4' }}>
        <div style={{ padding: '16px 20px', paddingTop: '70px' }} className="main-content">
          {children}
        </div>
      </main>
      <style>{\`@media (min-width: 769px) { .main-content { padding-top: 16px !important; } }\`}</style>
    </div>
  )
}
`
for (const d of ['whatsapp','market','ekip']) {
  yaz(`app/${d}/layout.tsx`, layout)
}

// ─── 6. SIDEBAR - TÜM SAYFALAR ───────────────────────────────────────────────
yaz('components/layout/Sidebar.tsx', `'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { grup:'ANA', items:[
    { href:'/dashboard',    i:'🏠', l:'Genel Bakis' },
  ]},
  { grup:'BAHCE', items:[
    { href:'/bahce',        i:'🌳', l:'Bahcelerim' },
    { href:'/bitki',        i:'🌱', l:'Bitkiler' },
    { href:'/operasyon',    i:'📋', l:'Operasyonlar' },
    { href:'/takvim',       i:'📅', l:'Takvim' },
    { href:'/qr',           i:'🔲', l:'QR Kodlar' },
  ]},
  { grup:'TARIM', items:[
    { href:'/ekim-takvimi', i:'🗓️', l:'Ekim Takvimi' },
    { href:'/sulama',       i:'💧', l:'Sulama Rehberi' },
    { href:'/pazar',        i:'📈', l:'Pazar Fiyatlari' },
    { href:'/market',       i:'🛒', l:'Tarim Marketi' },
  ]},
  { grup:'FİNANS', items:[
    { href:'/finans',       i:'💰', l:'Finanslar' },
    { href:'/rapor',        i:'📊', l:'Raporlar' },
  ]},
  { grup:'ARAÇLAR', items:[
    { href:'/ai-danisman',  i:'✨', l:'AI Danisман' },
    { href:'/bildirim',     i:'🔔', l:'Bildirimler' },
    { href:'/whatsapp',     i:'📱', l:'WhatsApp' },
    { href:'/ekip',         i:'👥', l:'Ekip' },
  ]},
]

export function Sidebar() {
  const pathname = usePathname()
  const [acik, setAcik] = useState(false)

  const cikis = async () => {
    await createClient().auth.signOut()
    window.location.href = '/auth/login'
  }

  const NavLink = ({ href, i, l }: any) => {
    const aktif = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
    return (
      <Link href={href} onClick={()=>setAcik(false)}
        style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,textDecoration:'none',fontSize:13,fontWeight:aktif?600:400,color:aktif?'white':'#9dbf85',background:aktif?'#547136':'transparent',transition:'all 0.15s'}}>
        <span style={{fontSize:16,flexShrink:0}}>{i}</span>
        <span>{l}</span>
      </Link>
    )
  }

  const SidebarContent = () => (
    <>
      <div style={{padding:'18px 14px 14px',borderBottom:'1px solid #3d5230',flexShrink:0}}>
        <p style={{color:'white',fontSize:17,fontWeight:'bold',margin:0}}>🌿 Akilli Bahce</p>
        <p style={{color:'#8aab6e',fontSize:11,margin:'2px 0 0'}}>Tarim Yonetim Sistemi</p>
      </div>
      <nav style={{flex:1,padding:'8px 8px',overflowY:'auto'}}>
        {NAV.map(({grup,items})=>(
          <div key={grup} style={{marginBottom:8}}>
            <p style={{fontSize:9,fontWeight:700,color:'#6a8a5a',margin:'8px 12px 4px',letterSpacing:1}}>{grup}</p>
            {items.map(item=><NavLink key={item.href} {...item} />)}
          </div>
        ))}
      </nav>
      <div style={{padding:'8px 8px',borderTop:'1px solid #3d5230',flexShrink:0}}>
        <Link href="/profil" onClick={()=>setAcik(false)}
          style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,color:'#9dbf85',textDecoration:'none',fontSize:13}}>
          <span>👤</span> Profilim
        </Link>
        <button onClick={cikis}
          style={{width:'100%',display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,color:'#f87171',background:'none',border:'none',cursor:'pointer',fontSize:13}}>
          <span>🚪</span> Cikis Yap
        </button>
      </div>
    </>
  )

  return (
    <>
      <aside style={{width:210,minHeight:'100vh',background:'#2f3d22',display:'flex',flexDirection:'column',flexShrink:0}} className="sb-d">
        <SidebarContent />
      </aside>
      <div style={{position:'fixed',top:0,left:0,right:0,zIndex:40,background:'#2f3d22',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 16px'}} className="sb-m">
        <span style={{color:'white',fontWeight:'bold',fontSize:16}}>🌿 Akilli Bahce</span>
        <button onClick={()=>setAcik(true)} style={{background:'none',border:'none',color:'white',fontSize:24,cursor:'pointer',padding:0}}>☰</button>
      </div>
      {acik && (
        <div style={{position:'fixed',inset:0,zIndex:50,display:'flex'}}>
          <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.5)'}} onClick={()=>setAcik(false)} />
          <aside style={{position:'relative',width:230,background:'#2f3d22',display:'flex',flexDirection:'column',height:'100%',boxShadow:'4px 0 20px rgba(0,0,0,0.3)'}}>
            <button onClick={()=>setAcik(false)} style={{position:'absolute',top:12,right:12,background:'none',border:'none',color:'white',fontSize:20,cursor:'pointer'}}>✕</button>
            <SidebarContent />
          </aside>
        </div>
      )}
      <style>{\`
        @media(max-width:768px){.sb-d{display:none!important}}
        @media(min-width:769px){.sb-m{display:none!important}}
      \`}</style>
    </>
  )
}
`)

// ─── 7. .ENV.LOCAL GÜNCELLE ───────────────────────────────────────────────────
const envEk = `
# WhatsApp (Twilio)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
`
try {
  const mevcut = fs.readFileSync('.env.local', 'utf8')
  if (!mevcut.includes('TWILIO_ACCOUNT_SID')) {
    fs.appendFileSync('.env.local', envEk)
    console.log('OK: .env.local guncellendi')
  }
} catch {
  console.log('SKIP: .env.local bulunamadi')
}

console.log('\n✅ YENİ ÖZELLİKLER EKLENDI!')
console.log('1. WhatsApp Bildirimleri - Twilio entegrasyonu, test gonder, ayarlar')
console.log('2. Tarim Marketi - Ilan ver/goster, filtrele, iletisim, karlilik')
console.log('3. Ekip Yonetimi - Bahce paylas, rol yetkileri, davet et')
console.log('')
console.log('Marketplace icin: Supabase > SQL Editor > supabase/market.sql calistir')
console.log('Ekip icin: Supabase > SQL Editor > supabase/ekip.sql calistir')
console.log('')
console.log('Simdi:')
console.log('  rmdir /s /q .next')
console.log('  npm run dev')
