import Link from 'next/link'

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
