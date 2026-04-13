const fs = require('fs')

const icerik = `'use client'
import { useState } from 'react'

const BELIRTILER = [
  'Yaprak sararmasi', 'Yaprak kararmasi', 'Yaprak dokulmesi', 'Yaprakta leke',
  'Solgunluk', 'Curume', 'Bocek', 'Kabuklanma', 'Buyume durmasi', 'Meyve catlama',
  'Kok curukluğu', 'Toprak kuflenmesi', 'Dal kuruma', 'Renk solgunlugu',
]

const TESHISLER = {
  'Yaprak sararmasi': [
    {
      hastalik: 'Azot Eksikligi',
      neden: 'Toprakta azot yetersizligi, asidik toprak veya asiri sulama',
      tedavi: [
        'Azotlu gubre uygulayin (ure veya amonyum nitrat)',
        'Toprak pH degerini 6.0-7.0 arasi tutun',
        'Sulama sikligini azaltin',
      ],
      onleme: [
        'Duzenli gübreleme programi yapin',
        'Toprak testi yaptirin',
        'Organik kompost kullanin',
      ],
    },
    {
      hastalik: 'Demir Eksikligi (Kloroz)',
      neden: 'Yuksek pH toprak demir alimini engeller',
      tedavi: [
        'Seletli demir (FeDTPA) uygulayin',
        'Toprak pH degerini dusurün (kukurt)',
        'Yaprak gubrelemesi yapin',
      ],
      onleme: [
        'pH degerini 5.5-6.5 arasi tutun',
        'Asidik organik materyaller kullanin',
      ],
    },
  ],
  'Yaprak kararmasi': [
    {
      hastalik: 'Alternaria Yaprak Yanikliği',
      neden: 'Alternaria spp. mantari, yuksek nem ve iliman sicaklik',
      tedavi: [
        'Bakirl fungisit uygulayin',
        'Hasta yapraklari toplayin',
        'Hava sirkulasyonunu artirin',
      ],
      onleme: [
        'Yapraklari isllatmadan sulayin',
        'Bitki aralarini acik tutun',
        'Dayanikli cesit secin',
      ],
    },
  ],
  'Yaprakta leke': [
    {
      hastalik: 'Septoria Yaprak Lekesi',
      neden: 'Septoria lycopersici mantari, serin ve yagisli hava',
      tedavi: [
        'Mancozeb veya bakir fungisit',
        'Alt yapraklari budayin',
        '7-10 gunde bir ilaclayin',
      ],
      onleme: [
        'Ustten sulama yapmayin',
        'Mulch uygulayin',
        'Munavebe yapin',
      ],
    },
    {
      hastalik: 'Orumcek Akari Zarari',
      neden: 'Tetranychus urticae - sicak ve kuru kosullarda coğalir',
      tedavi: [
        'Akarisit ilaci uygulayin',
        'Sabunlu su ile yikayin',
        'Dogal dusman birakın',
      ],
      onleme: [
        'Bağil nemi artirin',
        'Yabanci otlari temizleyin',
      ],
    },
  ],
  'Bocek': [
    {
      hastalik: 'Yaprak Biti (Afid)',
      neden: 'Sicak hava, tek tip bitki yetistirme',
      tedavi: [
        'Sabunlu su (5ml/L) puskurtu',
        'Neem yagi uygulayin',
        'Kimyasal: Imidakloprit',
      ],
      onleme: [
        'Sari tuzak kurun',
        'Faydali bocek birakın',
        'Munavebe yapin',
      ],
    },
    {
      hastalik: 'Beyaz Sinek',
      neden: 'Sera ortami, yuksek nem',
      tedavi: [
        'Sari yapiskán tuzak',
        'Pyretrin ilaci',
        'Biyolojik kontrol',
      ],
      onleme: [
        'Sera havalandirmasi',
        'Hasattan sonra temizlik',
      ],
    },
  ],
  'Curume': [
    {
      hastalik: 'Botrytis (Gri Kuf)',
      neden: 'Botrytis cinerea - yuksek nem, dusuk sicaklik',
      tedavi: [
        'Hasta kisimlar kesin',
        'Iprodion veya Boscalid fungisit',
        'Sicakligi 20-25°C tutun',
      ],
      onleme: [
        'Hava sirkulasyonu saglayin',
        'Asiri azot gübrelemeyin',
        'Hasarli yapraklari temizleyin',
      ],
    },
  ],
  'Kok curukluğu': [
    {
      hastalik: 'Pythium Kok Curukluğu',
      neden: 'Asiri sulama, kotu drenaj, soguk toprak',
      tedavi: [
        'Metalaksil uygulayin',
        'Sulama miktatini azaltin',
        'Drenaji iyilestirin',
      ],
      onleme: [
        'Iyi drene olan toprak kullanin',
        'Fide dip gubrerlemesi yapmayin',
        'Hastalıkli topraği sterilize edin',
      ],
    },
  ],
  'Solgunluk': [
    {
      hastalik: 'Fusarium Solgunluğu',
      neden: 'Fusarium oxysporum mantari, toprak yoluyla bulasir',
      tedavi: [
        'Asiri sulamadan kacinin',
        'Hasta bitkiyi sökün',
        'Topraği dezenfekte edin',
      ],
      onleme: [
        'Dayanikli cesit secin',
        'Munavebe yapin',
        'Temiz fide kullanin',
      ],
    },
  ],
  'Dal kuruma': [
    {
      hastalik: 'Kanser (Diaporthe)',
      neden: 'Mantar enfeksiyonu, yaralanmadan girer',
      tedavi: [
        'Hasta dallari kesin',
        'Yarali yerlere bakir suru',
        'Kesim aletlerini sterilize edin',
      ],
      onleme: [
        'Budama sonrasi yara kapatici kullanin',
        'Saglikli fide secin',
      ],
    },
  ],
}

export default function TeshisPage() {
  const [seciliBelirtiler, setSeciliBelirtiler] = useState([])
  const [sonuclar, setSonuclar] = useState([])

  const toggle = (b) => {
    setSeciliBelirtiler(prev =>
      prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b]
    )
    setSonuclar([])
  }

  const teshisYap = () => {
    const bulunan = []
    seciliBelirtiler.forEach(b => {
      const list = TESHISLER[b] || []
      list.forEach(t => {
        if (!bulunan.find(x => x.hastalik === t.hastalik)) {
          bulunan.push({ ...t, belirti: b })
        }
      })
    })
    setSonuclar(bulunan)
  }

  const sifirla = () => { setSeciliBelirtiler([]); setSonuclar([]) }

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Hastalik Teshis</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Belirtileri secin, olasihastalik ve tedaviyi oğrenin</p>

      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
          <h3 style={{margin:0,fontSize:16,fontWeight:600}}>Belirtileri Secin</h3>
          {seciliBelirtiler.length > 0 && (
            <button onClick={sifirla} style={{background:'none',border:'1px solid #ddd',borderRadius:8,padding:'5px 12px',cursor:'pointer',fontSize:12,color:'#666'}}>Temizle</button>
          )}
        </div>
        <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
          {BELIRTILER.map(b => (
            <button key={b} onClick={() => toggle(b)}
              style={{padding:'8px 16px',borderRadius:20,border:'1px solid',borderColor:seciliBelirtiler.includes(b)?'#c62828':'#ddd',background:seciliBelirtiler.includes(b)?'#ffebee':'white',color:seciliBelirtiler.includes(b)?'#c62828':'#555',cursor:'pointer',fontSize:13,fontWeight:seciliBelirtiler.includes(b)?600:400}}>
              {seciliBelirtiler.includes(b) ? 'v ' : ''}{b}
            </button>
          ))}
        </div>
        {seciliBelirtiler.length > 0 && (
          <button onClick={teshisYap}
            style={{marginTop:16,background:'#c62828',color:'white',border:'none',borderRadius:12,padding:'12px 28px',cursor:'pointer',fontSize:15,fontWeight:600}}>
            Teshis Yap ({seciliBelirtiler.length} belirti)
          </button>
        )}
      </div>

      {sonuclar.length > 0 && (
        <div>
          <h3 style={{fontSize:18,fontWeight:600,color:'#c62828',marginBottom:14}}>
            Olasi Hastaliklar ({sonuclar.length} sonuc)
          </h3>
          {sonuclar.map((t, i) => (
            <div key={i} style={{background:'white',borderRadius:16,border:'1px solid #ffcdd2',padding:20,marginBottom:12}}>
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
                <span style={{fontSize:24}}>🦠</span>
                <div>
                  <h4 style={{margin:0,fontSize:16,fontWeight:700,color:'#c62828'}}>{t.hastalik}</h4>
                  <p style={{margin:'2px 0 0',fontSize:13,color:'#888'}}>Belirti: {t.belirti}</p>
                </div>
              </div>
              <div style={{background:'#fff8e1',borderRadius:10,padding:12,marginBottom:12}}>
                <p style={{fontSize:13,fontWeight:600,color:'#e65100',margin:'0 0 4px'}}>Neden olur?</p>
                <p style={{fontSize:13,color:'#555',margin:0}}>{t.neden}</p>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div style={{background:'#ffebee',borderRadius:10,padding:12}}>
                  <p style={{fontSize:13,fontWeight:600,color:'#c62828',margin:'0 0 8px'}}>Tedavi</p>
                  {t.tedavi.map((ted, j) => (
                    <p key={j} style={{fontSize:12,color:'#555',margin:'3px 0'}}>• {ted}</p>
                  ))}
                </div>
                <div style={{background:'#e8f5e9',borderRadius:10,padding:12}}>
                  <p style={{fontSize:13,fontWeight:600,color:'#2e7d32',margin:'0 0 8px'}}>Onleme</p>
                  {t.onleme.map((on, j) => (
                    <p key={j} style={{fontSize:12,color:'#555',margin:'3px 0'}}>• {on}</p>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {seciliBelirtiler.length > 0 && sonuclar.length === 0 && (
        <div style={{textAlign:'center',padding:30,background:'#fffde7',borderRadius:16,border:'1px solid #fff9c4'}}>
          <p style={{color:'#f57f17',fontSize:14}}>Secilen belirtiler icin kayit bulunamadi. AI Danisман sayfasina sorun!</p>
        </div>
      )}

      <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:16,padding:20,marginTop:16}}>
        <h3 style={{margin:'0 0 12px',fontSize:15,fontWeight:600,color:'#166534'}}>Genel Ipuclari</h3>
        {[
          'Hastaliklari erken teshis etmek tedaviyi kolaylastirir.',
          'Kimyasal ilaclamadan once biyolojik yontemleri deneyin.',
          'Hastalikli bitki parcalarini kompostlamayin.',
          'Munavebe toprak kokenli hastaliklari onler.',
          'Stresli bitkiler hastalika daha duyarlidir.',
        ].map((tip, i) => (
          <p key={i} style={{fontSize:13,color:'#555',margin:'5px 0'}}>• {tip}</p>
        ))}
      </div>
    </div>
  )
}
`

fs.mkdirSync('app/teshis', { recursive: true })
fs.writeFileSync('app/teshis/page.tsx', icerik, 'utf8')
console.log('OK: app/teshis/page.tsx duzeltildi!')
