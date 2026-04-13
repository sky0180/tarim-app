const fs = require('fs')

fs.mkdirSync('app/whatsapp', { recursive: true })
fs.writeFileSync('app/whatsapp/page.tsx', `'use client'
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
    const bugun = new Date().toISOString().split('T')[0]
    const gecikmisOps = ops.filter(o => o.tarih < bugun)
    const bugunOps = ops.filter(o => o.tarih === bugun)
    const gelecekOps = ops.filter(o => o.tarih > bugun).slice(0, 3)

    const mesaj = [
      'Akilli Bahce Bildirimi',
      gecikmisOps.length > 0 ? gecikmisOps.length + ' operasyonunuz gecikti!' : 'Bekleyen operasyon yok.',
      ...gelecekOps.map((o: any) => o.tip + ' - ' + (o.bahceler?.ad || '') + ' (' + o.tarih + ')'),
    ].filter(Boolean).join(' | ')

    try {
      const res = await fetch('/api/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefon, mesaj }),
      })
      const json = await res.json()
      if (json.demo) {
        setSonuc('Demo mod aktif. Gercek gonderim icin Twilio API key ekleyin.')
      } else if (json.ok) {
        setSonuc('WhatsApp mesaji gonderildi!')
      } else {
        setSonuc('Hata: ' + (json.error || 'Bilinmeyen hata'))
      }
    } catch {
      setSonuc('Baglanti hatasi')
    }
    setGonderiliyor(false)
  }

  const telefKaydet = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('profiles').update({ telefon }).eq('id', user.id)
    setSonuc('Telefon numarasi kaydedildi!')
    setTimeout(() => setSonuc(''), 3000)
  }

  const bugun = new Date().toISOString().split('T')[0]
  const gecikmisOps = ops.filter(o => o.tarih < bugun)
  const bugunOps = ops.filter(o => o.tarih === bugun)
  const gelecekOps = ops.filter(o => o.tarih > bugun).slice(0, 3)

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>WhatsApp Bildirimleri</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Operasyon hatirlaticilarini WhatsApp ile alin</p>

      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Telefon Numarasi</h3>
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

      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Bildirim Ayarlari</h3>
        {[
          {k:'gecikmisBildirim', l:'Gecikmus operasyon uyarisi', a:'Operasyon tarihi gecince bildirim gonder'},
          {k:'hasatBildirim', l:'Hasat zamani hatirlaticisi', a:'Hasat tarihinden 3 gun once bildirim gonder'},
          {k:'hastaBitkiBildirim', l:'Hasta bitki uyarisi', a:'Bitki hasta durumuna gecince bildirim gonder'},
          {k:'gunlukOzet', l:'Gunluk ozet mesaji', a:'Her sabah gunun operasyonlarini gonder'},
        ].map(({k,l,a}) => (
          <div key={k} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 0',borderBottom:'1px solid #f5f5f5'}}>
            <div>
              <p style={{margin:0,fontWeight:500,fontSize:14}}>{l}</p>
              <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{a}</p>
            </div>
            <div
              onClick={() => setAyarlar(prev => ({...prev,[k]:!prev[k as keyof typeof prev]}))}
              style={{width:44,height:24,borderRadius:12,background:ayarlar[k as keyof typeof ayarlar]?'#547136':'#ddd',cursor:'pointer',position:'relative',transition:'background 0.2s',flexShrink:0}}>
              <div style={{position:'absolute',top:2,left:ayarlar[k as keyof typeof ayarlar]?20:2,width:20,height:20,borderRadius:'50%',background:'white',transition:'left 0.2s',boxShadow:'0 1px 3px rgba(0,0,0,0.2)'}} />
            </div>
          </div>
        ))}
      </div>

      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Test Mesaji Gonder</h3>
        <div style={{background:'#e8f5e9',borderRadius:12,padding:14,marginBottom:14,fontFamily:'monospace',fontSize:13,lineHeight:1.6}}>
          <p style={{margin:0,fontWeight:'bold'}}>Akilli Bahce Bildirimi</p>
          {gecikmisOps.length > 0 && <p style={{margin:'4px 0',color:'#c62828'}}>{gecikmisOps.length} operasyonunuz gecikti!</p>}
          {bugunOps.length > 0 && <p style={{margin:'4px 0',color:'#1565c0'}}>Bugun {bugunOps.length} operasyon var</p>}
          {gelecekOps.map((o:any) => <p key={o.id} style={{margin:'2px 0',color:'#555'}}>- {o.tip} ({o.bahceler?.ad})</p>)}
        </div>
        {sonuc && (
          <div style={{background:sonuc.includes('Hata')||sonuc.includes('hata')?'#ffebee':'#e8f5e9',border:'1px solid',borderColor:sonuc.includes('Hata')||sonuc.includes('hata')?'#ffcdd2':'#c8e6c9',borderRadius:10,padding:'10px 14px',marginBottom:12,fontSize:14}}>
            {sonuc}
          </div>
        )}
        <button onClick={testGonder} disabled={gonderiliyor||!telefon}
          style={{background:'#25D366',color:'white',border:'none',borderRadius:10,padding:'12px 24px',cursor:!telefon||gonderiliyor?'not-allowed':'pointer',fontSize:15,fontWeight:600,opacity:!telefon?0.5:1}}>
          {gonderiliyor ? 'Gonderiliyor...' : 'WhatsApp Gonder'}
        </button>
      </div>

      <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:16,padding:20}}>
        <h3 style={{margin:'0 0 12px',fontSize:16,fontWeight:600,color:'#166534'}}>Kurulum (Gercek WhatsApp icin)</h3>
        {[
          {n:'1', t:'Twilio hesabi ac', a:'twilio.com dan ucretsiz hesap olustur'},
          {n:'2', t:'WhatsApp Sandbox aktive et', a:'Twilio Console > Messaging > WhatsApp'},
          {n:'3', t:'.env.local dosyasina ekle', a:'TWILIO_ACCOUNT_SID ve TWILIO_AUTH_TOKEN'},
          {n:'4', t:'Telefonu sandbox ile eslestir', a:'Twilio numarasina join mesaji gonder'},
        ].map(({n,t,a}) => (
          <div key={n} style={{display:'flex',gap:12,marginBottom:12}}>
            <div style={{width:28,height:28,background:'#166534',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:13,fontWeight:'bold',flexShrink:0}}>{n}</div>
            <div>
              <p style={{margin:0,fontWeight:600,fontSize:14,color:'#166534'}}>{t}</p>
              <p style={{margin:'2px 0 0',fontSize:13,color:'#555'}}>{a}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
`, 'utf8')
console.log('OK: app/whatsapp/page.tsx duzeltildi!')
