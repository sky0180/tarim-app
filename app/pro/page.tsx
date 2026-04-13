'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function ProPage() {
  const [plan, setPlan] = useState('yillik')
  const [adim, setAdim] = useState(1)
  const [loading, setLoading] = useState(false)
  const [profil, setProfil] = useState<any>(null)
  const [kart, setKart] = useState({ sahip:'', numara:'', ay:'', yil:'', cvc:'' })
  const [sonuc, setSonuc] = useState('')
  const setK = (k: string) => (e: any) => setKart(f => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
      setProfil(p)
    })
  }, [])

  const fiyat = plan === 'yillik' ? '1490' : '149'
  const ayFiyat = plan === 'yillik' ? '124' : '149'

  const odeme = async () => {
    if (!kart.sahip || !kart.numara || !kart.ay || !kart.yil || !kart.cvc) {
      setSonuc('Lutfen tum kart bilgilerini doldurun.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/odeme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, kart: { ...kart, numara: kart.numara.replace(/\s/g,'') } }),
      })
      const json = await res.json()
      if (json.basarili) {
        setAdim(3)
      } else {
        setSonuc('Odeme basarisiz: ' + (json.error || 'Bilinmeyen hata'))
      }
    } catch {
      setSonuc('Baglanti hatasi. Tekrar deneyin.')
    }
    setLoading(false)
  }

  const kartFormat = (v: string) => v.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim().slice(0,19)

  if (adim === 3) {
    return (
      <div style={{maxWidth:480,margin:'60px auto',textAlign:'center',padding:20}}>
        <div style={{background:'white',borderRadius:24,border:'1px solid #c8e6c9',padding:40}}>
          <span style={{fontSize:64,display:'block',marginBottom:16}}>🎉</span>
          <h2 style={{fontSize:26,fontWeight:800,color:'#2f3d22',marginBottom:10}}>Pro Uyeliginiz Aktif!</h2>
          <p style={{color:'#666',fontSize:15,marginBottom:28}}>Tum Pro ozelliklerine erisebilirsiniz.</p>
          <Link href="/dashboard"
            style={{display:'block',background:'#547136',color:'white',borderRadius:14,padding:'14px',textDecoration:'none',fontSize:16,fontWeight:700}}>
            Dashboard'a Git
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{maxWidth:900,margin:'0 auto',padding:20}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:28}}>
        <Link href="/profil" style={{background:'#f0f0f0',padding:'8px 12px',borderRadius:8,textDecoration:'none',color:'#333',fontSize:14}}>Geri</Link>
        <h2 style={{fontSize:26,fontWeight:800,color:'#2f3d22',margin:0}}>Pro Uyelik</h2>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:24}}>
        {/* Sol: Plan + ozellikler */}
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          {/* Plan seçici */}
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:700}}>Plan Secin</h3>
            {[
              {v:'yillik',l:'Yillik',f:'₺1.490',a:'₺124/ay',s:'2 ay ucretsiz',ok:true},
              {v:'aylik',l:'Aylik',f:'₺149',a:'',s:'',ok:false},
            ].map(p => (
              <div key={p.v} onClick={() => setPlan(p.v)}
                style={{display:'flex',alignItems:'center',gap:12,padding:'14px',border:'2px solid',borderColor:plan===p.v?'#547136':'#eee',borderRadius:12,marginBottom:10,cursor:'pointer',background:plan===p.v?'#f1f8e9':'white'}}>
                <div style={{width:20,height:20,borderRadius:'50%',border:'2px solid',borderColor:plan===p.v?'#547136':'#ccc',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                  {plan===p.v && <div style={{width:10,height:10,borderRadius:'50%',background:'#547136'}} />}
                </div>
                <div style={{flex:1}}>
                  <div style={{display:'flex',alignItems:'center',gap:8}}>
                    <span style={{fontWeight:600,fontSize:15}}>{p.l}</span>
                    {p.ok && <span style={{background:'#e65100',color:'white',fontSize:11,padding:'2px 8px',borderRadius:20,fontWeight:600}}>{p.s}</span>}
                  </div>
                  {p.a && <p style={{margin:'2px 0 0',fontSize:12,color:'#888'}}>{p.a}</p>}
                </div>
                <span style={{fontWeight:800,fontSize:18,color:'#2f3d22'}}>{p.f}</span>
              </div>
            ))}
          </div>

          {/* Pro özellikler */}
          <div style={{background:'#2f3d22',borderRadius:16,padding:20,color:'white'}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:700}}>Pro ile neler var?</h3>
            {[
              'Sinırsiz bahce ve bitki',
              'AI Danisман sinırsiz kullanim',
              'WhatsApp bildirimleri',
              'Gercek zamanli sohbet',
              '5GB fotograf depolama',
              'Verim ve toprak analizi',
              'Ekip yonetimi',
              'CSV rapor export',
              'Oncelikli destek',
            ].map(o => (
              <p key={o} style={{display:'flex',alignItems:'center',gap:8,margin:'6px 0',fontSize:14,color:'#c8e6c9'}}>
                <span style={{color:'#8aab6e',fontWeight:'bold',flexShrink:0}}>✓</span> {o}
              </p>
            ))}
          </div>
        </div>

        {/* Sag: Kart bilgileri */}
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:24}}>
          <h3 style={{margin:'0 0 20px',fontSize:16,fontWeight:700}}>Kart Bilgileri</h3>

          {[
            {k:'sahip',l:'Kart Sahibi',p:'Ad Soyad',t:'text'},
            {k:'cvc',l:'CVC',p:'000',t:'text'},
          ].slice(0,0).map(({k,l,p,t}) => null)}

          <div style={{marginBottom:14}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Kart Sahibi</label>
            <input value={kart.sahip} onChange={setK('sahip')} placeholder="Ad Soyad"
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'11px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
          </div>

          <div style={{marginBottom:14}}>
            <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Kart Numarasi</label>
            <input value={kart.numara} onChange={e => setKart(k => ({...k,numara:kartFormat(e.target.value)}))}
              placeholder="0000 0000 0000 0000" maxLength={19}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'11px 12px',fontSize:15,boxSizing:'border-box',outline:'none',letterSpacing:2,fontFamily:'monospace'}} />
          </div>

          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,marginBottom:20}}>
            {[
              {k:'ay',l:'Ay',p:'MM',max:2},
              {k:'yil',l:'Yil',p:'YY',max:2},
              {k:'cvc',l:'CVC',p:'000',max:4},
            ].map(({k,l,p,max}) => (
              <div key={k}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                <input value={(kart as any)[k]} onChange={setK(k)} placeholder={p} maxLength={max}
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'11px 12px',fontSize:14,boxSizing:'border-box',outline:'none',textAlign:'center'}} />
              </div>
            ))}
          </div>

          {sonuc && (
            <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:10,marginBottom:14,fontSize:14}}>
              {sonuc}
            </div>
          )}

          <div style={{background:'#f5f5f5',borderRadius:12,padding:14,marginBottom:16}}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:14,marginBottom:4}}>
              <span style={{color:'#666'}}>Plan</span>
              <span style={{fontWeight:500}}>Akilli Bahce Pro ({plan === 'yillik' ? 'Yillik' : 'Aylik'})</span>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:16,fontWeight:800}}>
              <span>Toplam</span>
              <span style={{color:'#2f3d22'}}>₺{fiyat}</span>
            </div>
          </div>

          <button onClick={odeme} disabled={loading}
            style={{width:'100%',background:'#547136',color:'white',border:'none',borderRadius:14,padding:'15px',fontSize:16,fontWeight:800,cursor:'pointer',opacity:loading?0.7:1}}>
            {loading ? 'Isleniyor...' : 'Guvenli Ode ₺' + fiyat}
          </button>

          <div style={{display:'flex',alignItems:'center',gap:6,justifyContent:'center',marginTop:12,fontSize:12,color:'#888'}}>
            <span>🔒</span> SSL ile korunan odeme · iyzico altyapisi
          </div>

          <div style={{background:'#fff3e0',border:'1px solid #ffe0b2',borderRadius:10,padding:12,marginTop:14}}>
            <p style={{fontSize:12,color:'#e65100',margin:0}}>
              Demo mod: Gercek odeme icin .env.local dosyasina IYZICO_API_KEY ekleyin.
              Test kart: 5528790000000008 · CVC: 123 · Tarih: 12/30
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
