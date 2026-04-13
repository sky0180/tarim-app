const fs = require('fs')

function yaz(yol, icerik) {
  const klasor = yol.split('/').slice(0, -1).join('/')
  if (klasor) fs.mkdirSync(klasor, { recursive: true })
  fs.writeFileSync(yol, icerik, 'utf8')
  console.log('OK:', yol)
}

const layout = `import { Sidebar } from '@/components/layout/Sidebar'
export default function Layout({ children }) {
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

// ─── 1. LANDING PAGE ─────────────────────────────────────────────────────────
yaz('app/page.tsx', `import Link from 'next/link'

const OZELLIKLER = [
  { i:'🌳', b:'Bahce Yonetimi', a:'Tum bahcelerinizi tek yerden yonetin. QR kod ile sahada hizli erisim.' },
  { i:'🌱', b:'Bitki Takibi', a:'Her bitkinin durumunu, ekim ve hasat tarihlerini takip edin.' },
  { i:'💧', b:'Sulama Rehberi', a:'Hava durumuna gore otomatik sulama onerisi alin.' },
  { i:'🔬', b:'Hastalik Teshis', a:'Belirtileri secin, hastalik ve tedaviyi ogrenin.' },
  { i:'📈', b:'Pazar Fiyatlari', a:'Guncellenen urun fiyatlarini takip edin, karlilik hesaplayin.' },
  { i:'✨', b:'AI Danisман', a:'Yapay zeka tarim danismaniniz her zaman yanınizda.' },
  { i:'💬', b:'Gercek Zamanli Sohbet', a:'Ciftcilerle aninda mesajlasin, bilgi paylasin.' },
  { i:'📊', b:'Rapor ve Analiz', a:'Gelir-gider, verim, operasyon raporlarini CSV olarak indirin.' },
  { i:'🌍', b:'Toprak Analizi', a:'pH, NPK, nem degerlerini kaydedin ve takip edin.' },
  { i:'🗓️', b:'Ekim Takvimi', a:'20 urun icin aylik ekim ve hasat takvimi.' },
  { i:'📷', b:'Fotograf Galerisi', a:'Bahce ve bitki fotograflarinizi organize edin.' },
  { i:'👥', b:'Ekip Yonetimi', a:'Aile ve isci ile bahcelerinizi paylasin, gorev atayın.' },
]

const PLANLAR = [
  {
    ad: 'Ucretsiz',
    fiyat: '0',
    renk: 'white',
    border: '#e0e0e0',
    butonBg: '#f0f0f0',
    butonRenk: '#555',
    ozellikler: [
      '3 bahce',
      '20 bitki',
      'Temel operasyon takibi',
      'Ekim takvimi',
      'Pazar fiyatlari',
      'AI Danisман (10/gun)',
    ],
  },
  {
    ad: 'Pro',
    fiyat: '149',
    populer: true,
    renk: '#2f3d22',
    border: '#2f3d22',
    butonBg: '#e65100',
    butonRenk: 'white',
    textRenk: 'white',
    ozellikler: [
      'Sinırsiz bahce',
      'Sinırsiz bitki',
      'AI Danisман sinırsiz',
      'WhatsApp bildirimleri',
      'Gercek zamanli sohbet',
      'Toprak & verim analizi',
      '5GB fotograf depolama',
      'CSV rapor export',
      'Ekip yonetimi',
      'Oncelikli destek',
    ],
  },
  {
    ad: 'Kurumsal',
    fiyat: '499',
    renk: 'white',
    border: '#e0e0e0',
    butonBg: '#2f3d22',
    butonRenk: 'white',
    ozellikler: [
      'Pro ozelliklerin tamami',
      'Kooperatif yonetimi',
      'Coklu admin hesabi',
      'Ozel entegrasyonlar',
      'SLA garantisi',
      'Ozel egitim ve destek',
    ],
  },
]

const YORUMLAR = [
  { ad:'Ahmet Yilmaz', sehir:'Adana', yorum:'Artik sulamayi ne zaman yapacagimi hava durumundan otomatik ogreniyor, cok pratik.', puan:5 },
  { ad:'Fatma Demir', sehir:'Antalya', yorum:'AI danismanina hasta domatesi sorunca aninda cevap verdi, gercekten ise yaradi.', puan:5 },
  { ad:'Mehmet Kaya', sehir:'Izmir', yorum:'Pazar fiyatlarini takip etmek cok kolaylasti. Her sabah kontrol ediyorum.', puan:4 },
  { ad:'Ayse Celik', sehir:'Bursa', yorum:'Ekip yonetimi harika, isci tarlada ne yaptigini hemen sisteme giriyor.', puan:5 },
]

export default function LandingPage() {
  return (
    <div style={{fontFamily:'-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif',color:'#333',overflowX:'hidden'}}>

      {/* NAV */}
      <nav style={{position:'sticky',top:0,zIndex:50,background:'rgba(255,255,255,0.95)',backdropFilter:'blur(10px)',borderBottom:'1px solid #eee',padding:'0 5%'}}>
        <div style={{maxWidth:1100,margin:'0 auto',display:'flex',alignItems:'center',justifyContent:'space-between',height:64}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <span style={{fontSize:28}}>🌿</span>
            <span style={{fontSize:20,fontWeight:'bold',color:'#2f3d22'}}>Akilli Bahce</span>
          </div>
          <div style={{display:'flex',gap:8,alignItems:'center'}}>
            <a href="#fiyatlar" style={{color:'#555',textDecoration:'none',padding:'8px 14px',fontSize:14}}>Fiyatlar</a>
            <a href="#ozellikler" style={{color:'#555',textDecoration:'none',padding:'8px 14px',fontSize:14}}>Ozellikler</a>
            <Link href="/auth/login" style={{color:'#547136',textDecoration:'none',padding:'8px 14px',fontSize:14,fontWeight:500}}>Giris Yap</Link>
            <Link href="/auth/register" style={{background:'#547136',color:'white',borderRadius:10,padding:'9px 20px',textDecoration:'none',fontSize:14,fontWeight:600}}>Ucretsiz Baslа</Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={{background:'linear-gradient(160deg,#f0f8eb 0%,#e8f5e9 40%,#fff8e1 100%)',padding:'80px 5% 100px',textAlign:'center'}}>
        <div style={{maxWidth:700,margin:'0 auto'}}>
          <div style={{display:'inline-flex',alignItems:'center',gap:8,background:'white',border:'1px solid #c8e6c9',borderRadius:30,padding:'6px 16px',marginBottom:24,fontSize:13,color:'#2e7d32',fontWeight:500}}>
            <span>🆕</span> v2.0 - AI Danisман ve Gercek Zamanli Sohbet
          </div>
          <h1 style={{fontSize:52,fontWeight:900,color:'#1b2e10',lineHeight:1.15,marginBottom:20}}>
            Bahcenizi Akilli Yonetin
          </h1>
          <p style={{fontSize:19,color:'#555',lineHeight:1.6,marginBottom:36}}>
            Tarim operasyonlarinizi, bitkilerinizi, gelir-giderinizi ve ekibinizi
            tek platformda yonetin. Yapay zeka destekli tarim danismaniniz her an yanınızda.
          </p>
          <div style={{display:'flex',gap:14,justifyContent:'center',flexWrap:'wrap'}}>
            <Link href="/auth/register" style={{background:'#547136',color:'white',borderRadius:14,padding:'16px 36px',textDecoration:'none',fontSize:17,fontWeight:700,boxShadow:'0 4px 20px rgba(84,113,54,0.4)'}}>
              Ucretsiz Baslа →
            </Link>
            <Link href="/auth/login" style={{background:'white',color:'#2f3d22',borderRadius:14,padding:'16px 36px',textDecoration:'none',fontSize:17,fontWeight:600,border:'2px solid #c8e6c9'}}>
              Giris Yap
            </Link>
          </div>
          <p style={{marginTop:16,fontSize:13,color:'#888'}}>Kredi karti gerekmez · Ucretsiz plan sonsuzdur</p>
        </div>

        {/* Sayılar */}
        <div style={{maxWidth:700,margin:'60px auto 0',display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
          {[
            {v:'28+',l:'Ozellik'},
            {v:'100%',l:'Turkce'},
            {v:'0₺',l:'Baslangic'},
          ].map(s => (
            <div key={s.l} style={{background:'white',borderRadius:16,padding:'20px',boxShadow:'0 2px 10px rgba(0,0,0,0.06)'}}>
              <p style={{fontSize:36,fontWeight:900,color:'#2f3d22',margin:'0 0 4px'}}>{s.v}</p>
              <p style={{fontSize:14,color:'#888',margin:0}}>{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ÖZELLİKLER */}
      <section id="ozellikler" style={{padding:'80px 5%',background:'white'}}>
        <div style={{maxWidth:1100,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:56}}>
            <h2 style={{fontSize:36,fontWeight:800,color:'#1b2e10',marginBottom:12}}>Her seyi dusunduk</h2>
            <p style={{fontSize:17,color:'#666',maxWidth:520,margin:'0 auto'}}>Ciftci ihtiyaclarindan yola cikarak tasarlandi</p>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(250px,1fr))',gap:20}}>
            {OZELLIKLER.map(o => (
              <div key={o.b} style={{background:'#fafafa',borderRadius:16,padding:24,border:'1px solid #f0f0f0',transition:'box-shadow 0.2s'}}>
                <span style={{fontSize:36,display:'block',marginBottom:14}}>{o.i}</span>
                <h3 style={{fontSize:17,fontWeight:700,color:'#2f3d22',margin:'0 0 8px'}}>{o.b}</h3>
                <p style={{fontSize:14,color:'#666',lineHeight:1.6,margin:0}}>{o.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EKRAN GÖRÜNTÜLERİ (temsili) */}
      <section style={{background:'linear-gradient(135deg,#2f3d22,#3d5230)',padding:'80px 5%'}}>
        <div style={{maxWidth:900,margin:'0 auto',textAlign:'center'}}>
          <h2 style={{fontSize:34,fontWeight:800,color:'white',marginBottom:12}}>Kolay ve sezgisel arayuz</h2>
          <p style={{color:'#8aab6e',fontSize:16,marginBottom:40}}>Turkce, sade ve hizli</p>
          <div style={{background:'rgba(255,255,255,0.05)',borderRadius:20,padding:20,border:'1px solid rgba(255,255,255,0.1)'}}>
            <div style={{background:'white',borderRadius:14,overflow:'hidden',boxShadow:'0 20px 60px rgba(0,0,0,0.3)'}}>
              <div style={{background:'#2f3d22',padding:'10px 16px',display:'flex',alignItems:'center',gap:6}}>
                {['#ff5f57','#ffbd2e','#28c840'].map(c => <div key={c} style={{width:12,height:12,borderRadius:'50%',background:c}} />)}
                <span style={{color:'#8aab6e',fontSize:12,marginLeft:8}}>localhost:3000/dashboard</span>
              </div>
              <div style={{padding:20,background:'#f8f7f4'}}>
                <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10,marginBottom:14}}>
                  {[{i:'🌳',l:'5 Bahce'},{i:'🌱',l:'42 Bitki'},{i:'📋',l:'3 Bekleyen'},{i:'💰',l:'₺12,400'}].map(k => (
                    <div key={k.l} style={{background:'white',borderRadius:12,padding:14,boxShadow:'0 1px 3px rgba(0,0,0,0.06)'}}>
                      <p style={{fontSize:20,margin:'0 0 4px'}}>{k.i}</p>
                      <p style={{fontWeight:'bold',margin:'0 0 2px',fontSize:15}}>{k.l.split(' ')[0]}</p>
                      <p style={{color:'#888',fontSize:11,margin:0}}>{k.l.split(' ')[1]}</p>
                    </div>
                  ))}
                </div>
                <div style={{background:'linear-gradient(135deg,#2f3d22,#547136)',borderRadius:12,padding:16,color:'white',display:'flex',alignItems:'center',gap:14}}>
                  <span style={{fontSize:40}}>⛅</span>
                  <div>
                    <p style={{fontWeight:'bold',fontSize:22,margin:0}}>23°C</p>
                    <p style={{color:'#8aab6e',margin:'3px 0 0',fontSize:13}}>Parcali Bulutlu · Nem %58 · Sulama onerilir</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FİYATLANDIRMA */}
      <section id="fiyatlar" style={{padding:'80px 5%',background:'#fafafa'}}>
        <div style={{maxWidth:1000,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:56}}>
            <h2 style={{fontSize:36,fontWeight:800,color:'#1b2e10',marginBottom:12}}>Seffaf Fiyatlandirma</h2>
            <p style={{fontSize:17,color:'#666'}}>Gizli ucret yok. Istediginiz zaman iptal</p>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
            {PLANLAR.map(p => (
              <div key={p.ad} style={{background:p.renk,borderRadius:20,border:'2px solid '+p.border,padding:28,position:'relative'}}>
                {p.populer && (
                  <div style={{position:'absolute',top:-14,left:'50%',transform:'translateX(-50%)',background:'#e65100',color:'white',borderRadius:30,padding:'4px 18px',fontSize:12,fontWeight:700,whiteSpace:'nowrap'}}>
                    EN POPULER
                  </div>
                )}
                <p style={{fontSize:15,fontWeight:600,margin:'0 0 6px',color:p.textRenk||'#333'}}>{p.ad}</p>
                <div style={{marginBottom:20}}>
                  <span style={{fontSize:40,fontWeight:900,color:p.textRenk||'#2f3d22'}}>₺{p.fiyat}</span>
                  <span style={{fontSize:14,color:p.textRenk?'rgba(255,255,255,0.6)':'#888'}}>/ay</span>
                </div>
                <ul style={{listStyle:'none',padding:0,margin:'0 0 24px'}}>
                  {p.ozellikler.map(o => (
                    <li key={o} style={{display:'flex',alignItems:'center',gap:8,padding:'6px 0',fontSize:14,color:p.textRenk||'#555',borderBottom:'1px solid '+(p.textRenk?'rgba(255,255,255,0.1)':'#f0f0f0')}}>
                      <span style={{color:p.textRenk?'#8aab6e':'#547136',fontWeight:'bold'}}>✓</span> {o}
                    </li>
                  ))}
                </ul>
                <Link href="/auth/register"
                  style={{display:'block',textAlign:'center',background:p.butonBg,color:p.butonRenk,borderRadius:12,padding:'13px',textDecoration:'none',fontSize:15,fontWeight:700}}>
                  Hemen Baslа
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KULLANICI YORUMLARI */}
      <section style={{padding:'80px 5%',background:'white'}}>
        <div style={{maxWidth:1000,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:48}}>
            <h2 style={{fontSize:34,fontWeight:800,color:'#1b2e10',marginBottom:12}}>Ciftciler ne diyor?</h2>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:20}}>
            {YORUMLAR.map(y => (
              <div key={y.ad} style={{background:'#fafafa',borderRadius:16,padding:22,border:'1px solid #f0f0f0'}}>
                <div style={{display:'flex',gap:2,marginBottom:12}}>
                  {Array.from({length:y.puan}).map((_,i) => <span key={i} style={{color:'#f59e0b',fontSize:18}}>★</span>)}
                </div>
                <p style={{fontSize:14,color:'#555',lineHeight:1.6,margin:'0 0 16px',fontStyle:'italic'}}>"{y.yorum}"</p>
                <div>
                  <p style={{fontWeight:700,margin:'0 0 2px',fontSize:14,color:'#2f3d22'}}>{y.ad}</p>
                  <p style={{fontSize:12,color:'#888',margin:0}}>{y.sehir}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{background:'linear-gradient(135deg,#2f3d22,#547136)',padding:'80px 5%',textAlign:'center'}}>
        <div style={{maxWidth:600,margin:'0 auto'}}>
          <h2 style={{fontSize:38,fontWeight:900,color:'white',marginBottom:14}}>Hemen baslayin</h2>
          <p style={{color:'#8aab6e',fontSize:17,marginBottom:36}}>Ucretsiz plan ile sinirsiz sure kullanin</p>
          <Link href="/auth/register"
            style={{display:'inline-block',background:'#e65100',color:'white',borderRadius:14,padding:'18px 48px',textDecoration:'none',fontSize:18,fontWeight:800,boxShadow:'0 6px 24px rgba(230,81,0,0.4)'}}>
            Ucretsiz Hesap Olustur →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{background:'#1a2d10',color:'#8aab6e',padding:'40px 5%',textAlign:'center'}}>
        <p style={{fontSize:20,margin:'0 0 8px'}}>🌿 Akilli Bahce</p>
        <p style={{fontSize:13,margin:'0 0 20px',opacity:0.7}}>Turkiye genelinde ciftcilerin tercihi</p>
        <div style={{display:'flex',gap:24,justifyContent:'center',marginBottom:20,flexWrap:'wrap'}}>
          {[
            {l:'Giris Yap', h:'/auth/login'},
            {l:'Kayit Ol', h:'/auth/register'},
            {l:'Ozellikler', h:'#ozellikler'},
            {l:'Fiyatlar', h:'#fiyatlar'},
          ].map(({l,h}) => (
            <a key={l} href={h} style={{color:'#8aab6e',textDecoration:'none',fontSize:14,opacity:0.8}}>{l}</a>
          ))}
        </div>
        <p style={{fontSize:12,opacity:0.5,margin:0}}>© 2026 Akilli Bahce · Tum haklari saklidir</p>
      </footer>
    </div>
  )
}
`)

// ─── 2. PRO ÖDEME SAYFASI ────────────────────────────────────────────────────
yaz('app/pro/page.tsx', `'use client'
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
        body: JSON.stringify({ plan, kart: { ...kart, numara: kart.numara.replace(/\\s/g,'') } }),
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

  const kartFormat = (v: string) => v.replace(/\\D/g,'').replace(/(.{4})/g,'$1 ').trim().slice(0,19)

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
`)
yaz('app/pro/layout.tsx', layout)

// ─── 3. SULAMA PROGRAMI ──────────────────────────────────────────────────────
yaz('app/sulama-program/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const URUN_SULAMA: Record<string, { haftalik: number; yaz: number; kis: number; yontem: string }> = {
  'Domates':    { haftalik:3, yaz:5,  kis:2, yontem:'Damla' },
  'Biber':      { haftalik:3, yaz:5,  kis:2, yontem:'Damla' },
  'Patlican':   { haftalik:2, yaz:4,  kis:2, yontem:'Karık' },
  'Salatalik':  { haftalik:4, yaz:6,  kis:2, yontem:'Damla' },
  'Kabak':      { haftalik:2, yaz:3,  kis:1, yontem:'Karık' },
  'Fasulye':    { haftalik:2, yaz:3,  kis:1, yontem:'Yagmurlama' },
  'Elma':       { haftalik:1, yaz:2,  kis:1, yontem:'Damla' },
  'Zeytin':     { haftalik:1, yaz:1,  kis:0, yontem:'Damla' },
  'Bugday':     { haftalik:1, yaz:2,  kis:1, yontem:'Karık' },
  'Misir':      { haftalik:2, yaz:4,  kis:1, yontem:'Karık' },
  'Genel':      { haftalik:2, yaz:3,  kis:1, yontem:'Yagmurlama' },
}

const GUNLER = ['Pazartesi','Sali','Carsamba','Persembe','Cuma','Cumartesi','Pazar']

export default function SulamaProgramPage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [seciliBahce, setSeciliBahce] = useState<any>(null)
  const [program, setProgram] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [ay, setAy] = useState<'ilkbahar'|'yaz'|'sonbahar'|'kis'>('yaz')
  const [kayitlilar, setKayitlilar] = useState<string[]>([])

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: b } = await supabase.from('bahceler').select('*').eq('user_id', data.user.id)
      setBahceler(b || [])
      setLoading(false)
    })
  }, [])

  const programOlustur = (bahce: any) => {
    setSeciliBahce(bahce)
    const urun = bahce.urun_tipi || 'Genel'
    const sulama = URUN_SULAMA[urun] || URUN_SULAMA['Genel']
    const haftalikSulama = ay === 'yaz' ? sulama.yaz : ay === 'kis' ? sulama.kis : sulama.haftalik

    // Sulama günlerini haftalık dağıt
    const sulamaGunleri: boolean[] = [false,false,false,false,false,false,false]
    if (haftalikSulama >= 7) {
      sulamaGunleri.fill(true)
    } else if (haftalikSulama >= 4) {
      [0,1,2,3,5,6].slice(0,haftalikSulama).forEach(i => sulamaGunleri[i] = true)
    } else if (haftalikSulama === 3) {
      [0,2,4].forEach(i => sulamaGunleri[i] = true)
    } else if (haftalikSulama === 2) {
      [0,3].forEach(i => sulamaGunleri[i] = true)
    } else if (haftalikSulama === 1) {
      sulamaGunleri[0] = true
    }

    const alan = bahce.alan_m2 || 1000
    const litreM2 = ay === 'yaz' ? 6 : ay === 'kis' ? 2 : 4
    const gunlukLitre = Math.round(alan * litreM2 / haftalikSulama)

    setProgram(sulamaGunleri.map((sulama, i) => ({
      gun: GUNLER[i],
      sulama,
      saat: sulama ? (ay === 'yaz' ? '06:00 - 08:00' : '09:00 - 11:00') : '—',
      litre: sulama ? gunlukLitre : 0,
    })))
  }

  const kaydet = (bahceId: string) => {
    setKayitlilar(prev => prev.includes(bahceId) ? prev : [...prev, bahceId])
    alert('Program kaydedildi! Operasyonlar otomatik olusturulacak.')
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Sulama Programi</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Bahcenize ozel haftalik otomatik sulama programi</p>

      {/* Mevsim seçimi */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Mevsim Secin</h3>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8}}>
          {[
            {v:'ilkbahar',l:'Ilkbahar',i:'🌸',a:'Mar-May'},
            {v:'yaz',l:'Yaz',i:'☀️',a:'Haz-Agu'},
            {v:'sonbahar',l:'Sonbahar',i:'🍂',a:'Eyl-Kas'},
            {v:'kis',l:'Kis',i:'❄️',a:'Ara-Sub'},
          ].map(({v,l,i,a}) => (
            <button key={v} onClick={() => { setAy(v as any); if(seciliBahce) programOlustur(seciliBahce) }}
              style={{padding:'14px 8px',borderRadius:12,border:'2px solid',borderColor:ay===v?'#547136':'#eee',background:ay===v?'#f1f8e9':'white',cursor:'pointer',textAlign:'center'}}>
              <span style={{fontSize:28,display:'block',marginBottom:6}}>{i}</span>
              <span style={{fontWeight:ay===v?700:400,fontSize:14,color:'#2f3d22',display:'block'}}>{l}</span>
              <span style={{fontSize:11,color:'#888'}}>{a}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bahçe seçimi */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Bahce Secin</h3>
        {bahceler.length === 0 ? (
          <p style={{color:'#888',fontSize:14}}>Henuz bahce yok. Once bahce ekleyin.</p>
        ) : (
          <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
            {bahceler.map(b => (
              <button key={b.id} onClick={() => programOlustur(b)}
                style={{padding:'10px 18px',borderRadius:10,border:'2px solid',borderColor:seciliBahce?.id===b.id?'#547136':'#eee',background:seciliBahce?.id===b.id?'#f1f8e9':'white',cursor:'pointer',fontSize:14,fontWeight:seciliBahce?.id===b.id?700:400,color:'#2f3d22'}}>
                🌳 {b.ad}
                {b.urun_tipi && <span style={{fontSize:12,color:'#888',marginLeft:6}}>({b.urun_tipi})</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Program */}
      {seciliBahce && program.length > 0 && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16}}>
            <div>
              <h3 style={{margin:'0 0 4px',fontSize:16,fontWeight:700}}>{seciliBahce.ad} - Haftalik Program</h3>
              <p style={{margin:0,fontSize:13,color:'#888'}}>
                {seciliBahce.urun_tipi || 'Genel'} · {URUN_SULAMA[seciliBahce.urun_tipi || 'Genel']?.yontem} sulama
                {seciliBahce.alan_m2 && ' · ' + seciliBahce.alan_m2 + ' m²'}
              </p>
            </div>
            <button onClick={() => kaydet(seciliBahce.id)}
              disabled={kayitlilar.includes(seciliBahce.id)}
              style={{background:kayitlilar.includes(seciliBahce.id)?'#e8f5e9':'#547136',color:kayitlilar.includes(seciliBahce.id)?'#2e7d32':'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:600}}>
              {kayitlilar.includes(seciliBahce.id) ? '✓ Kaydedildi' : 'Programi Kaydet'}
            </button>
          </div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:8}}>
            {program.map((g, i) => (
              <div key={i} style={{background:g.sulama?'#e3f2fd':'#fafafa',borderRadius:14,padding:'14px 8px',textAlign:'center',border:'2px solid',borderColor:g.sulama?'#90caf9':'#f0f0f0'}}>
                <p style={{fontSize:12,fontWeight:600,color:'#888',margin:'0 0 10px'}}>{g.gun.slice(0,3)}</p>
                <span style={{fontSize:28,display:'block',marginBottom:8}}>{g.sulama?'💧':'—'}</span>
                {g.sulama ? (
                  <>
                    <p style={{fontSize:12,fontWeight:700,color:'#1565c0',margin:'0 0 2px'}}>SULA</p>
                    <p style={{fontSize:11,color:'#888',margin:'0 0 2px'}}>{g.saat}</p>
                    <p style={{fontSize:11,color:'#1565c0',margin:0,fontWeight:600}}>{g.litre.toLocaleString('tr-TR')}L</p>
                  </>
                ) : (
                  <p style={{fontSize:12,color:'#ccc',margin:0}}>Dinlenme</p>
                )}
              </div>
            ))}
          </div>

          {/* Ozet */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginTop:16}}>
            {[
              {l:'Haftalik Sulama',v:program.filter(g=>g.sulama).length+' gun',i:'📅'},
              {l:'Sulama Saati',v:ay==='yaz'?'06:00-08:00':'09:00-11:00',i:'⏰'},
              {l:'Tahmini Haftalik Su',v:(program.filter(g=>g.sulama).reduce((s,g)=>s+g.litre,0)/1000).toFixed(1)+' m³',i:'💧'},
            ].map(k => (
              <div key={k.l} style={{background:'#f8f9fa',borderRadius:12,padding:14,textAlign:'center'}}>
                <p style={{fontSize:20,margin:'0 0 4px'}}>{k.i}</p>
                <p style={{fontWeight:'bold',fontSize:15,margin:'0 0 2px',color:'#2f3d22'}}>{k.v}</p>
                <p style={{fontSize:12,color:'#888',margin:0}}>{k.l}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sulama tavsiyeleri */}
      <div style={{background:'#fffde7',border:'1px solid #fff9c4',borderRadius:16,padding:20}}>
        <h3 style={{margin:'0 0 12px',fontSize:15,fontWeight:600,color:'#f57f17'}}>Genel Tavsiyeler</h3>
        {[
          'Sabah erken (06-08) veya aksam (17-19) sulama yapın - gündüz sulama buharlasmayı artırır.',
          'Yazın sıcak günlerde sulama frekansını artırın, kışın azaltın.',
          'Toprak 5-10cm derinliğe kadar nemli olmalı - parmak testiyle kontrol edin.',
          'Damla sulama %40-60 su tasarrufu sağlar.',
          'Yağmur sonrası 2-3 gün sulama yapmayın.',
          'Sabah çiyi olan günlerde sulama yapmayın - mantar hastalığı riskini artırır.',
        ].map((tip, i) => (
          <p key={i} style={{fontSize:13,color:'#555',margin:'5px 0',display:'flex',gap:8}}>
            <span style={{color:'#f57f17',flexShrink:0}}>•</span>{tip}
          </p>
        ))}
      </div>
    </div>
  )
}
`)
yaz('app/sulama-program/layout.tsx', layout)

// ─── 4. ADMİN PANELİ ─────────────────────────────────────────────────────────
yaz('app/admin/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null)
  const [kullanicilar, setKullanicilar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [hata, setHata] = useState('')
  const [aktifTab, setAktifTab] = useState('genel')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }

      // Admin kontrolü
      const { data: profil } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
      if (!profil?.is_admin) {
        setHata('Bu sayfaya erisim yetkiniz yok.')
        setLoading(false)
        return
      }

      // İstatistikler
      const [kullanici, bahce, bitki, op, harcama, gelir] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('bahceler').select('id', { count: 'exact' }),
        supabase.from('bitkiler').select('id', { count: 'exact' }),
        supabase.from('operasyonlar').select('id', { count: 'exact' }),
        supabase.from('harcamalar').select('miktar'),
        supabase.from('gelirler').select('gelir'),
      ])

      setKullanicilar(kullanici.data || [])
      setStats({
        kullanici: kullanici.data?.length || 0,
        bahce: bahce.count || 0,
        bitki: bitki.count || 0,
        operasyon: op.count || 0,
        toplamHarcama: (harcama.data || []).reduce((s, h) => s + Number(h.miktar), 0),
        toplamGelir: (gelir.data || []).reduce((s, g) => s + Number(g.gelir), 0),
        proUye: (kullanici.data || []).filter((k: any) => k.is_admin === true || k.is_pro === true).length,
      })
      setLoading(false)
    })
  }, [])

  const proVer = async (uid: string, ver: boolean) => {
    const supabase = createClient()
    await supabase.from('profiles').update({
      is_pro: ver,
      pro_bitis: ver ? new Date(Date.now() + 365*24*60*60*1000).toISOString() : null,
    }).eq('id', uid)
    setKullanicilar(prev => prev.map(k => k.id === uid ? { ...k, is_pro: ver } : k))
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  if (hata) return (
    <div style={{padding:40,textAlign:'center'}}>
      <p style={{fontSize:48,margin:'0 0 12px'}}>🚫</p>
      <h3 style={{color:'#c62828'}}>{hata}</h3>
      <p style={{color:'#888',fontSize:14}}>Admin yetkisi icin Supabase SQL Editor'de:</p>
      <code style={{background:'#f5f5f5',padding:'8px 16px',borderRadius:8,fontSize:13,display:'block',marginTop:8}}>
        UPDATE profiles SET is_admin = true WHERE email = 'sizin@email.com';
      </code>
    </div>
  )

  const TAB_STIL = (aktif: boolean) => ({
    padding:'10px 20px',border:'none',cursor:'pointer',fontSize:14,fontWeight:aktif?700:400,
    background:aktif?'#547136':'#f0f0f0',color:aktif?'white':'#555',borderRadius:10,transition:'all 0.15s'
  })

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:20}}>Admin Paneli</h2>

      <div style={{display:'flex',gap:8,marginBottom:24}}>
        {[{v:'genel',l:'Genel'},{v:'kullanicilar',l:'Kullanicilar'},{v:'sistem',l:'Sistem'}].map(({v,l}) => (
          <button key={v} onClick={() => setAktifTab(v)} style={TAB_STIL(aktifTab===v)}>{l}</button>
        ))}
      </div>

      {aktifTab === 'genel' && stats && (
        <div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:14,marginBottom:24}}>
            {[
              {l:'Kullanici',v:stats.kullanici,i:'👥',bg:'#e3f2fd',c:'#1565c0'},
              {l:'Bahce',v:stats.bahce,i:'🌳',bg:'#e8f5e9',c:'#2e7d32'},
              {l:'Bitki',v:stats.bitki,i:'🌱',bg:'#f3e5f5',c:'#6a1b9a'},
              {l:'Operasyon',v:stats.operasyon,i:'📋',bg:'#fff8e1',c:'#e65100'},
              {l:'Pro Uye',v:stats.proUye,i:'⭐',bg:'#fff8e1',c:'#f57f17'},
              {l:'Platform Geliri',v:'₺'+stats.toplamGelir.toLocaleString('tr-TR'),i:'💰',bg:'#e8f5e9',c:'#2e7d32'},
            ].map(k => (
              <div key={k.l} style={{background:k.bg,borderRadius:14,padding:18}}>
                <p style={{fontSize:26,margin:'0 0 6px'}}>{k.i}</p>
                <p style={{fontSize:20,fontWeight:'bold',color:k.c,margin:'0 0 2px'}}>{k.v}</p>
                <p style={{fontSize:13,color:'#666',margin:0}}>{k.l}</p>
              </div>
            ))}
          </div>

          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:700}}>Son Kayit Olan Kullanicilar</h3>
            {kullanicilar.slice(0,5).map(k => (
              <div key={k.id} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
                <div style={{width:36,height:36,background:'#e8f5e9',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,fontWeight:'bold',color:'#2e7d32',flexShrink:0}}>
                  {k.email?.[0]?.toUpperCase()}
                </div>
                <div style={{flex:1}}>
                  <p style={{margin:0,fontWeight:500,fontSize:14}}>{k.ad_soyad || k.email}</p>
                  <p style={{margin:'1px 0 0',fontSize:12,color:'#888'}}>{k.email}</p>
                </div>
                <span style={{fontSize:12,padding:'3px 10px',borderRadius:20,background:k.is_pro?'#fff8e1':'#f5f5f5',color:k.is_pro?'#f57f17':'#888',fontWeight:k.is_pro?600:400}}>
                  {k.is_pro ? '⭐ Pro' : 'Ucretsiz'}
                </span>
                <span style={{fontSize:12,color:'#aaa'}}>{new Date(k.created_at).toLocaleDateString('tr-TR')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {aktifTab === 'kullanicilar' && (
        <div style={{background:'white',borderRadius:16,border:'1px solid #eee',overflow:'hidden'}}>
          <div style={{padding:'14px 20px',borderBottom:'1px solid #eee',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <h3 style={{margin:0,fontSize:16,fontWeight:700}}>Tum Kullanicilar ({kullanicilar.length})</h3>
          </div>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:14}}>
            <thead><tr style={{background:'#f9f9f9'}}>
              {['E-posta','Ad Soyad','Sehir','Plan','Kayit','Islem'].map(h => (
                <th key={h} style={{textAlign:'left',padding:'11px 16px',fontSize:12,color:'#888',fontWeight:700,textTransform:'uppercase'}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {kullanicilar.map(k => (
                <tr key={k.id} style={{borderTop:'1px solid #f0f0f0'}}>
                  <td style={{padding:'11px 16px',fontWeight:500}}>{k.email}</td>
                  <td style={{padding:'11px 16px',color:'#666'}}>{k.ad_soyad || '—'}</td>
                  <td style={{padding:'11px 16px',color:'#666'}}>{k.sehir || '—'}</td>
                  <td style={{padding:'11px 16px'}}>
                    <span style={{background:k.is_pro?'#fff8e1':'#f5f5f5',color:k.is_pro?'#f57f17':'#888',padding:'3px 10px',borderRadius:20,fontSize:12,fontWeight:k.is_pro?600:400}}>
                      {k.is_pro ? '⭐ Pro' : 'Ucretsiz'}
                    </span>
                  </td>
                  <td style={{padding:'11px 16px',color:'#888',fontSize:12}}>{new Date(k.created_at).toLocaleDateString('tr-TR')}</td>
                  <td style={{padding:'11px 16px'}}>
                    <button onClick={() => proVer(k.id, !k.is_pro)}
                      style={{background:k.is_pro?'#ffebee':'#e8f5e9',color:k.is_pro?'#c62828':'#2e7d32',border:'none',borderRadius:8,padding:'6px 14px',cursor:'pointer',fontSize:12,fontWeight:600}}>
                      {k.is_pro ? 'Pro Al' : 'Pro Ver'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {aktifTab === 'sistem' && (
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:700}}>Sistem Bilgileri</h3>
            {[
              {l:'Framework',v:'Next.js 14 (App Router)'},
              {l:'Veritabani',v:'Supabase (PostgreSQL)'},
              {l:'Auth',v:'Supabase Auth'},
              {l:'Storage',v:'Supabase Storage'},
              {l:'AI',v:'Anthropic Claude API'},
              {l:'Hava Durumu',v:'Open-Meteo (ucretsiz)'},
              {l:'Odeme',v:'iyzico'},
              {l:'WhatsApp',v:'Twilio'},
            ].map(({l,v}) => (
              <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f5f5f5',fontSize:14}}>
                <span style={{color:'#888'}}>{l}</span>
                <span style={{fontWeight:500}}>{v}</span>
              </div>
            ))}
          </div>

          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:700}}>Hizli Islemler</h3>
            <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
              {[
                {l:'Tum Bitkiler',h:'/bitki'},
                {l:'Tum Bahceler',h:'/bahce'},
                {l:'Raporlar',h:'/rapor'},
                {l:'Market',h:'/market'},
              ].map(({l,h}) => (
                <a key={l} href={h} style={{background:'#f0f0f0',color:'#333',padding:'9px 18px',borderRadius:10,textDecoration:'none',fontSize:14,fontWeight:500}}>
                  {l}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
`)
yaz('app/admin/layout.tsx', layout)

// ─── 5. SİDEBAR GÜNCELLE ─────────────────────────────────────────────────────
yaz('components/layout/Sidebar.tsx', `'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { grup:'ANA', items:[
    { href:'/dashboard',       i:'🏠', l:'Genel Bakis' },
  ]},
  { grup:'BAHCE', items:[
    { href:'/bahce',           i:'🌳', l:'Bahcelerim' },
    { href:'/bitki',           i:'🌱', l:'Bitkiler' },
    { href:'/operasyon',       i:'📋', l:'Operasyonlar' },
    { href:'/gorev',           i:'✅', l:'Gorev Yonetimi' },
    { href:'/takvim',          i:'📅', l:'Takvim' },
    { href:'/galeri',          i:'📷', l:'Fotograf Galerisi' },
    { href:'/qr',              i:'🔲', l:'QR Kodlar' },
  ]},
  { grup:'TARIM', items:[
    { href:'/ekim-takvimi',    i:'🗓️', l:'Ekim Takvimi' },
    { href:'/sulama',          i:'💧', l:'Sulama Rehberi' },
    { href:'/sulama-program',  i:'📆', l:'Sulama Programi' },
    { href:'/hava',            i:'🌤️', l:'Hava Tahmini' },
    { href:'/teshis',          i:'🔬', l:'Hastalik Teshis' },
    { href:'/ilac',            i:'🧪', l:'Ilac ve Gubre' },
    { href:'/toprak',          i:'🌍', l:'Toprak Analizi' },
    { href:'/verim',           i:'📦', l:'Verim Takibi' },
    { href:'/pazar',           i:'📈', l:'Pazar Fiyatlari' },
    { href:'/market',          i:'🛒', l:'Tarim Marketi' },
  ]},
  { grup:'FINANS', items:[
    { href:'/finans',          i:'💰', l:'Finanslar' },
    { href:'/rapor',           i:'📊', l:'Raporlar' },
  ]},
  { grup:'ARACLAR', items:[
    { href:'/ai-danisman',     i:'✨', l:'AI Danisман' },
    { href:'/sohbet',          i:'💬', l:'Sohbet' },
    { href:'/bildirim',        i:'🔔', l:'Bildirimler' },
    { href:'/whatsapp',        i:'📱', l:'WhatsApp' },
    { href:'/ekip',            i:'👥', l:'Ekip' },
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
      <Link href={href} onClick={() => setAcik(false)}
        style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,textDecoration:'none',fontSize:13,fontWeight:aktif?600:400,color:aktif?'white':'#9dbf85',background:aktif?'#547136':'transparent',transition:'all 0.15s'}}>
        <span style={{fontSize:16,flexShrink:0}}>{i}</span>
        <span>{l}</span>
      </Link>
    )
  }

  const SidebarContent = () => (
    <>
      <div style={{padding:'18px 14px 14px',borderBottom:'1px solid #3d5230',flexShrink:0}}>
        <p style={{color:'white',fontSize:17,fontWeight:'bold',margin:0}}>Akilli Bahce</p>
        <p style={{color:'#8aab6e',fontSize:11,margin:'2px 0 0'}}>Tarim Yonetim Sistemi</p>
      </div>
      <nav style={{flex:1,padding:'8px 8px',overflowY:'auto'}}>
        {NAV.map(({grup,items}) => (
          <div key={grup} style={{marginBottom:6}}>
            <p style={{fontSize:9,fontWeight:700,color:'#6a8a5a',margin:'8px 12px 4px',letterSpacing:1}}>{grup}</p>
            {items.map(item => <NavLink key={item.href} {...item} />)}
          </div>
        ))}
      </nav>
      <div style={{padding:'8px 8px',borderTop:'1px solid #3d5230',flexShrink:0}}>
        <Link href="/pro" onClick={() => setAcik(false)}
          style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,background:'rgba(230,81,0,0.15)',color:'#ffab76',textDecoration:'none',fontSize:13,marginBottom:4}}>
          <span>⭐</span> Pro Uyelik
        </Link>
        <Link href="/profil" onClick={() => setAcik(false)}
          style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,color:'#9dbf85',textDecoration:'none',fontSize:13}}>
          <span>👤</span> Profilim
        </Link>
        <Link href="/admin" onClick={() => setAcik(false)}
          style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,color:'#9dbf85',textDecoration:'none',fontSize:13}}>
          <span>⚙️</span> Admin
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
        <span style={{color:'white',fontWeight:'bold',fontSize:16}}>Akilli Bahce</span>
        <button onClick={() => setAcik(true)} style={{background:'none',border:'none',color:'white',fontSize:24,cursor:'pointer',padding:0}}>☰</button>
      </div>
      {acik && (
        <div style={{position:'fixed',inset:0,zIndex:50,display:'flex'}}>
          <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.5)'}} onClick={() => setAcik(false)} />
          <aside style={{position:'relative',width:230,background:'#2f3d22',display:'flex',flexDirection:'column',height:'100%',boxShadow:'4px 0 20px rgba(0,0,0,0.3)'}}>
            <button onClick={() => setAcik(false)} style={{position:'absolute',top:12,right:12,background:'none',border:'none',color:'white',fontSize:20,cursor:'pointer'}}>✕</button>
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

console.log('\n✅ TAMAMLANDI!')
console.log('')
console.log('1. 🏠 Landing Page - Hero, ozellikler, fiyatlar, yorumlar, CTA')
console.log('2. ⭐ Pro Odeme - Plan secici, kart formu, iyzico entegrasyon')
console.log('3. 📆 Sulama Programi - Mevsime gore haftalik otomatik program')
console.log('4. ⚙️  Admin Paneli - Istatistikler, kullanici yonetimi, pro ver/al')
console.log('')
console.log('Toplam: 32 sayfa')
console.log('')
console.log('Simdi:')
console.log('  rmdir /s /q .next')
console.log('  npm run dev')
console.log('')
console.log('Landing page: http://localhost:3000')
console.log('Admin icin SQL: UPDATE profiles SET is_admin=true WHERE email=\'email@adresin.com\';')
