'use client'
import { useEffect, useState } from 'react'

// Gerçek uygulamada TMO/hal API'si kullanılır
// Şimdilik simüle edilmiş veri + trend
const BASE_FIYATLAR: Record<string, { fiyat: number, birim: string, kategori: string }> = {
  'Domates':      { fiyat: 12.50, birim: 'kg', kategori: 'Sebze' },
  'Biber (sivri)':{ fiyat: 18.00, birim: 'kg', kategori: 'Sebze' },
  'Patlican':     { fiyat: 15.00, birim: 'kg', kategori: 'Sebze' },
  'Salatalik':    { fiyat: 10.00, birim: 'kg', kategori: 'Sebze' },
  'Marul':        { fiyat: 8.00,  birim: 'adet', kategori: 'Sebze' },
  'Kabak':        { fiyat: 9.50,  birim: 'kg', kategori: 'Sebze' },
  'Havuc':        { fiyat: 11.00, birim: 'kg', kategori: 'Sebze' },
  'Patates':      { fiyat: 14.00, birim: 'kg', kategori: 'Sebze' },
  'Sogan':        { fiyat: 16.00, birim: 'kg', kategori: 'Sebze' },
  'Sarimsak':     { fiyat: 80.00, birim: 'kg', kategori: 'Sebze' },
  'Elma':         { fiyat: 22.00, birim: 'kg', kategori: 'Meyve' },
  'Armut':        { fiyat: 25.00, birim: 'kg', kategori: 'Meyve' },
  'Uzum':         { fiyat: 30.00, birim: 'kg', kategori: 'Meyve' },
  'Portakal':     { fiyat: 18.00, birim: 'kg', kategori: 'Meyve' },
  'Limon':        { fiyat: 20.00, birim: 'kg', kategori: 'Meyve' },
  'Cileği':       { fiyat: 45.00, birim: 'kg', kategori: 'Meyve' },
  'Zeytin':       { fiyat: 55.00, birim: 'kg', kategori: 'Meyve' },
  'Bugday':       { fiyat: 9.80,  birim: 'kg', kategori: 'Tahil' },
  'Misir':        { fiyat: 7.50,  birim: 'kg', kategori: 'Tahil' },
  'Ayciçegi':     { fiyat: 18.50, birim: 'kg', kategori: 'Tahil' },
}

export default function PazarPage() {
  const [fiyatlar, setFiyatlar] = useState<any[]>([])
  const [filtre, setFiltre] = useState('Hepsi')
  const [arama, setArama] = useState('')
  const [siralama, setSiralama] = useState<'ad'|'fiyat_asc'|'fiyat_desc'>('ad')

  useEffect(() => {
    // Simülasyon: gerçekçi fiyat dalgalanması
    const list = Object.entries(BASE_FIYATLAR).map(([ad, v]) => {
      const degisim = (Math.random() - 0.5) * 0.15 // ±%7.5
      const fiyat = v.fiyat * (1 + degisim)
      return {
        ad, ...v,
        fiyat: Math.round(fiyat * 100) / 100,
        degisim: Math.round(degisim * 100),
        guncelleme: new Date().toLocaleTimeString('tr-TR', { hour:'2-digit', minute:'2-digit' }),
      }
    })
    setFiyatlar(list)
  }, [])

  const kategoriler = ['Hepsi', 'Sebze', 'Meyve', 'Tahil']

  let liste = fiyatlar.filter(f =>
    (filtre === 'Hepsi' || f.kategori === filtre) &&
    f.ad.toLowerCase().includes(arama.toLowerCase())
  )

  if (siralama === 'fiyat_asc') liste = [...liste].sort((a,b)=>a.fiyat-b.fiyat)
  else if (siralama === 'fiyat_desc') liste = [...liste].sort((a,b)=>b.fiyat-a.fiyat)
  else liste = [...liste].sort((a,b)=>a.ad.localeCompare(b.ad))

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:4,flexWrap:'wrap',gap:10}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>📈 Pazar Fiyatlari</h2>
          <p style={{color:'#888',fontSize:13,margin:'4px 0 0'}}>Simüle edilmiş veri — gerçek uygulamada hal/TMO API bağlanır</p>
        </div>
        <div style={{background:'#fff3e0',border:'1px solid #ffe0b2',borderRadius:10,padding:'8px 14px',fontSize:13,color:'#e65100'}}>
          ℹ️ Referans fiyatlar. Yerel hal fiyatlari farklılık gösterebilir.
        </div>
      </div>

      {/* Filtreler */}
      <div style={{display:'flex',gap:8,marginBottom:14,flexWrap:'wrap'}}>
        {kategoriler.map(k=>(
          <button key={k} onClick={()=>setFiltre(k)}
            style={{padding:'8px 18px',borderRadius:20,border:'none',cursor:'pointer',fontSize:13,fontWeight:filtre===k?600:400,background:filtre===k?'#547136':'#f0f0f0',color:filtre===k?'white':'#555'}}>
            {k}
          </button>
        ))}
        <select value={siralama} onChange={e=>setSiralama(e.target.value as any)}
          style={{padding:'8px 14px',borderRadius:20,border:'1px solid #ddd',fontSize:13,background:'white',marginLeft:'auto',cursor:'pointer',outline:'none'}}>
          <option value="ad">Isme Gore</option>
          <option value="fiyat_asc">En Ucuz</option>
          <option value="fiyat_desc">En Pahali</option>
        </select>
      </div>

      <div style={{marginBottom:14}}>
        <input value={arama} onChange={e=>setArama(e.target.value)} placeholder="🔍 Urun ara..."
          style={{width:'100%',border:'1px solid #ddd',borderRadius:12,padding:'11px 16px',fontSize:14,outline:'none',boxSizing:'border-box'}} />
      </div>

      {/* Fiyat listesi */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',overflow:'hidden'}}>
        <div style={{display:'grid',gridTemplateColumns:'1fr auto auto auto',gap:0,background:'#f9f9f9',padding:'10px 16px',borderBottom:'1px solid #eee'}}>
          {['Urun','Fiyat','Degisim','Guncelleme'].map(h=>(
            <p key={h} style={{margin:0,fontSize:11,fontWeight:700,color:'#888',textTransform:'uppercase',textAlign:h!=='Urun'?'right':'left'}}>{h}</p>
          ))}
        </div>
        {liste.map(f=>(
          <div key={f.ad} style={{display:'grid',gridTemplateColumns:'1fr auto auto auto',gap:0,padding:'12px 16px',borderBottom:'1px solid #f5f5f5',alignItems:'center'}}>
            <div>
              <p style={{margin:0,fontWeight:500,fontSize:14}}>{f.ad}</p>
              <p style={{margin:'2px 0 0',fontSize:11,color:'#888'}}>{f.kategori} · /{f.birim}</p>
            </div>
            <p style={{margin:0,fontWeight:'bold',fontSize:15,textAlign:'right',paddingRight:16}}>₺{f.fiyat.toFixed(2)}</p>
            <div style={{textAlign:'right',paddingRight:16}}>
              <span style={{background:f.degisim>=0?'#e8f5e9':'#ffebee',color:f.degisim>=0?'#2e7d32':'#c62828',padding:'3px 8px',borderRadius:20,fontSize:12,fontWeight:600}}>
                {f.degisim>=0?'+':''}{f.degisim}%
              </span>
            </div>
            <p style={{margin:0,fontSize:11,color:'#888',textAlign:'right'}}>{f.guncelleme}</p>
          </div>
        ))}
      </div>

      {/* Karlılık hesaplayıcı */}
      <KarHesap fiyatlar={fiyatlar} />
    </div>
  )
}

function KarHesap({ fiyatlar }: { fiyatlar: any[] }) {
  const [urun, setUrun] = useState('')
  const [kg, setKg] = useState('')
  const [maliyet, setMaliyet] = useState('')

  const seciliFiyat = fiyatlar.find(f=>f.ad===urun)?.fiyat || 0
  const gelir = seciliFiyat * parseFloat(kg||'0')
  const kar = gelir - parseFloat(maliyet||'0')

  return (
    <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginTop:16}}>
      <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:600}}>🧮 Karlilik Hesaplayici</h3>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12,marginBottom:16}}>
        <div>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Urun</label>
          <select value={urun} onChange={e=>setUrun(e.target.value)}
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
            <option value="">Secin</option>
            {fiyatlar.map(f=><option key={f.ad} value={f.ad}>{f.ad}</option>)}
          </select>
        </div>
        <div>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Miktar (kg)</label>
          <input type="number" value={kg} onChange={e=>setKg(e.target.value)} placeholder="1000"
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
        </div>
        <div>
          <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:6}}>Toplam Maliyet (₺)</label>
          <input type="number" value={maliyet} onChange={e=>setMaliyet(e.target.value)} placeholder="5000"
            style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
        </div>
      </div>
      {urun && kg && maliyet && (
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12}}>
          {[
            {l:'Tahmini Gelir',v:'₺'+gelir.toLocaleString('tr-TR',{minimumFractionDigits:2}),c:'#1565c0'},
            {l:'Toplam Maliyet',v:'₺'+parseFloat(maliyet).toLocaleString('tr-TR'),c:'#c62828'},
            {l:'Net Kar',v:(kar>=0?'+':'')+'₺'+kar.toLocaleString('tr-TR',{minimumFractionDigits:2}),c:kar>=0?'#2e7d32':'#c62828'},
          ].map(k=>(
            <div key={k.l} style={{background:'#f9f9f9',borderRadius:12,padding:14,textAlign:'center'}}>
              <p style={{fontSize:12,color:'#888',margin:'0 0 4px'}}>{k.l}</p>
              <p style={{fontSize:18,fontWeight:'bold',color:k.c,margin:0}}>{k.v}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
