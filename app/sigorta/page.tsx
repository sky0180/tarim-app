'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const SIGORTA_TIPLERI = [
  {
    tip: 'Don Sigortasi',
    ikon: '❄️',
    renk: '#e3f2fd',
    aciklama: 'Dona bagli bitki kayiplarini teminat altina alir',
    limit: '₺50.000',
    prim: '₺800/yil',
    kurumlar: ['Tarım Sigortası A.Ş.', 'Güven Sigorta'],
  },
  {
    tip: 'Dolu Sigortasi',
    ikon: '⛈️',
    renk: '#f3e5f5',
    aciklama: 'Dolu hasarini karsilar, en yaygin tarim sigortasi',
    limit: '₺100.000',
    prim: '₺1.200/yil',
    kurumlar: ['TARSİM', 'Anadolu Sigorta'],
  },
  {
    tip: 'Seller Sigortasi',
    ikon: '🌊',
    renk: '#e8f5e9',
    aciklama: 'Sel ve tasan kayiplarini karsilar',
    limit: '₺75.000',
    prim: '₺950/yil',
    kurumlar: ['TARSİM', 'Zurich Sigorta'],
  },
  {
    tip: 'Kuraklık Sigortasi',
    ikon: '🌵',
    renk: '#fff8e1',
    aciklama: 'Kuraklıktan kaynaklanan verim kayiplarini teminat altina alir',
    limit: '₺80.000',
    prim: '₺1.500/yil',
    kurumlar: ['TARSİM'],
  },
  {
    tip: 'Hayvan Sigortasi',
    ikon: '🐄',
    renk: '#fce4ec',
    aciklama: 'Ciftlik hayvanlari icin hastalik ve kaza teminati',
    limit: '₺25.000',
    prim: '₺600/yil',
    kurumlar: ['Allianz Sigorta', 'AXA Sigorta'],
  },
]

export default function SigortaPage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [bitkiler, setBitkiler] = useState<any[]>([])
  const [harcamalar, setHarcamalar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [basvuruModal, setBasvuruModal] = useState(false)
  const [seciliSigorta, setSeciliSigorta] = useState<any>(null)
  const [form, setForm] = useState({ ad:'', telefon:'', email:'', alan:'', urun:'', notlar:'' })
  const [gonderildi, setGonderildi] = useState(false)
  const set = (k: string) => (e: any) => setForm(f => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const uid = data.user.id
      const [b, bi, h, p] = await Promise.all([
        supabase.from('bahceler').select('*').eq('user_id', uid),
        supabase.from('bitkiler').select('*').eq('user_id', uid),
        supabase.from('harcamalar').select('miktar').eq('user_id', uid),
        supabase.from('profiles').select('*').eq('id', uid).single(),
      ])
      setBahceler(b.data || [])
      setBitkiler(bi.data || [])
      setHarcamalar(h.data || [])
      if (p.data) {
        setForm(f => ({
          ...f,
          ad: p.data.ad_soyad || '',
          telefon: p.data.telefon || '',
          urun: (b.data || [])[0]?.urun_tipi || '',
          alan: (b.data || []).reduce((s: number, b: any) => s + (Number(b.alan_m2)||0), 0).toString(),
        }))
      }
      setLoading(false)
    })
  }, [])

  const basvur = () => {
    // Gerçek uygulamada sigorta şirketine API isteği gönderilir
    setGonderildi(true)
    setTimeout(() => {
      setBasvuruModal(false)
      setGonderildi(false)
    }, 3000)
  }

  const toplamAlan = bahceler.reduce((s, b) => s + (Number(b.alan_m2)||0), 0)
  const toplamHarcama = harcamalar.reduce((s, h) => s + (Number(h.miktar)||0), 0)
  const hastaOran = bitkiler.length > 0 ? Math.round(bitkiler.filter(b=>b.durum==='hasta').length/bitkiler.length*100) : 0

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>Tarim Sigortasi</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Bahcelerinizi dogal afetlere karsi sigortalayin</p>

      {/* Risk özeti */}
      <div style={{background:'linear-gradient(135deg,#1565c0,#1976d2)',borderRadius:18,padding:24,color:'white',marginBottom:20}}>
        <h3 style={{margin:'0 0 16px',fontSize:16,fontWeight:700}}>Risk Degerlendirmesi</h3>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:14}}>
          {[
            {l:'Toplam Alan',v:toplamAlan.toLocaleString('tr-TR')+' m²',i:'📐'},
            {l:'Bahce Sayisi',v:bahceler.length,i:'🌳'},
            {l:'Yillik Harcama',v:'₺'+toplamHarcama.toLocaleString('tr-TR'),i:'💰'},
            {l:'Hasta Bitki',v:'%'+hastaOran,i:hastaOran>20?'⚠️':'✅'},
          ].map(k => (
            <div key={k.l} style={{background:'rgba(255,255,255,0.1)',borderRadius:12,padding:14,textAlign:'center'}}>
              <p style={{fontSize:20,margin:'0 0 4px'}}>{k.i}</p>
              <p style={{fontWeight:'bold',fontSize:16,margin:'0 0 2px'}}>{k.v}</p>
              <p style={{fontSize:11,opacity:0.7,margin:0}}>{k.l}</p>
            </div>
          ))}
        </div>
        <div style={{marginTop:16,background:'rgba(255,255,255,0.1)',borderRadius:12,padding:14}}>
          <p style={{margin:0,fontSize:14,fontWeight:500}}>
            {toplamAlan > 5000
              ? '⚠️ Genis alanınız icin kapsamli sigorta oneriyoruz. TARSiM'den teklif alin.'
              : '✅ Alan buyuklugune uygun temel sigorta paketleri mevcuttur.'}
          </p>
        </div>
      </div>

      {/* Sigorta tipleri */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:16,marginBottom:20}}>
        {SIGORTA_TIPLERI.map(s => (
          <div key={s.tip} style={{background:'white',borderRadius:16,border:'1px solid #eee',overflow:'hidden',boxShadow:'0 1px 4px rgba(0,0,0,0.06)'}}>
            <div style={{background:s.renk,padding:'16px 20px',display:'flex',alignItems:'center',gap:12}}>
              <span style={{fontSize:32}}>{s.ikon}</span>
              <h3 style={{margin:0,fontSize:16,fontWeight:700,color:'#2f3d22'}}>{s.tip}</h3>
            </div>
            <div style={{padding:20}}>
              <p style={{fontSize:14,color:'#555',lineHeight:1.5,margin:'0 0 14px'}}>{s.aciklama}</p>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
                <div style={{background:'#f8f9fa',borderRadius:10,padding:10,textAlign:'center'}}>
                  <p style={{fontSize:12,color:'#888',margin:'0 0 2px'}}>Teminat Limiti</p>
                  <p style={{fontWeight:700,color:'#2f3d22',margin:0}}>{s.limit}</p>
                </div>
                <div style={{background:'#f8f9fa',borderRadius:10,padding:10,textAlign:'center'}}>
                  <p style={{fontSize:12,color:'#888',margin:'0 0 2px'}}>Tahmini Prim</p>
                  <p style={{fontWeight:700,color:'#2e7d32',margin:0}}>{s.prim}</p>
                </div>
              </div>
              <p style={{fontSize:12,color:'#888',margin:'0 0 12px'}}>
                Kurumlar: {s.kurumlar.join(', ')}
              </p>
              <button
                onClick={() => { setSeciliSigorta(s); setBasvuruModal(true) }}
                style={{width:'100%',background:'#1565c0',color:'white',border:'none',borderRadius:10,padding:'11px',cursor:'pointer',fontSize:14,fontWeight:600}}>
                Teklif Al
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* TARSiM bilgisi */}
      <div style={{background:'#e8f5e9',border:'1px solid #c8e6c9',borderRadius:16,padding:20,marginBottom:16}}>
        <h3 style={{margin:'0 0 10px',fontSize:16,fontWeight:700,color:'#1b5e20'}}>TARSiM Hakkinda</h3>
        <p style={{fontSize:14,color:'#2e7d32',lineHeight:1.6,margin:'0 0 12px'}}>
          Tarim Sigortaları Havuzu (TARSiM), Turkiye'de tarim sigortalarini duzenleven resmi kurumdur.
          Devlet destekli primler ile kapsamli guvence saglar.
        </p>
        <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
          <a href="https://www.tarsim.gov.tr" target="_blank" rel="noopener noreferrer"
            style={{background:'#2e7d32',color:'white',borderRadius:10,padding:'9px 18px',textDecoration:'none',fontSize:14,fontWeight:500}}>
            TARSiM Web Sitesi
          </a>
          <a href="tel:08502552728"
            style={{background:'white',color:'#2e7d32',border:'1px solid #2e7d32',borderRadius:10,padding:'9px 18px',textDecoration:'none',fontSize:14,fontWeight:500}}>
            0850 255 2728
          </a>
        </div>
      </div>

      {/* Başvuru formu - hasar bildirimi */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
        <h3 style={{margin:'0 0 10px',fontSize:16,fontWeight:700}}>Hasar Bildirimi Nasil Yapilir?</h3>
        {[
          {n:'1',t:'Hasari belgeleyin',a:'Foto çekin, tarih ve alan bilgisini not edin. Akilli Bahce'deki kayitlarınız delil olarak kullanilabilir.'},
          {n:'2',t:'Sigorta sirketini arayin',a:'24 saat icinde bildirim zorunludur. Gecikme tazminat hakkını etkileyebilir.'},
          {n:'3',t:'Eksper gelisini bekleyin',a:'Sigorta sirketi eksper gonderir. Bahcede bulunun ve kayitlarınızı hazir tutun.'},
          {n:'4',t:'Tazminat odemesi',a:'Eksper raporu onaylandiktan sonra 30 gun icinde tazminat odenir.'},
        ].map(({n,t,a}) => (
          <div key={n} style={{display:'flex',gap:14,marginBottom:14}}>
            <div style={{width:32,height:32,background:'#1565c0',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:'bold',fontSize:14,flexShrink:0}}>{n}</div>
            <div>
              <p style={{margin:'0 0 3px',fontWeight:600,fontSize:14,color:'#2f3d22'}}>{t}</p>
              <p style={{margin:0,fontSize:13,color:'#666',lineHeight:1.5}}>{a}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Başvuru modalı */}
      {basvuruModal && seciliSigorta && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:480,maxHeight:'90vh',overflowY:'auto'}}>
            {gonderildi ? (
              <div style={{textAlign:'center',padding:30}}>
                <span style={{fontSize:56,display:'block',marginBottom:14}}>✅</span>
                <h3 style={{color:'#2e7d32',margin:'0 0 8px'}}>Basvurunuz Alindi!</h3>
                <p style={{color:'#666',fontSize:14}}>Sigorta danismani 24 saat icinde sizinle iletisime gececek.</p>
              </div>
            ) : (
              <>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
                  <div>
                    <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>{seciliSigorta.tip}</h3>
                    <p style={{margin:'2px 0 0',fontSize:13,color:'#888'}}>{seciliSigorta.prim}</p>
                  </div>
                  <button onClick={() => setBasvuruModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>x</button>
                </div>
                {[
                  {k:'ad',l:'Ad Soyad',p:'Ahmet Yilmaz',t:'text'},
                  {k:'telefon',l:'Telefon',p:'+905321234567',t:'tel'},
                  {k:'email',l:'Email',p:'ahmet@mail.com',t:'email'},
                  {k:'urun',l:'Urun Tipi',p:'Domates',t:'text'},
                  {k:'alan',l:'Toplam Alan (m²)',p:'5000',t:'number'},
                ].map(({k,l,p,t}) => (
                  <div key={k} style={{marginBottom:12}}>
                    <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                    <input type={t} value={(form as any)[k]} onChange={set(k)} placeholder={p}
                      style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
                  </div>
                ))}
                <div style={{marginBottom:20}}>
                  <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Ek Notlar</label>
                  <textarea value={form.notlar} onChange={set('notlar')} placeholder="Varsa hasar bilgisi veya sorularinizi yazın..." rows={3}
                    style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',resize:'none'}} />
                </div>
                <div style={{background:'#e8f5e9',borderRadius:10,padding:12,marginBottom:16,fontSize:13,color:'#2e7d32'}}>
                  Akilli Bahce kayitlariniz (bahce, bitki, operasyon gecmisi) sigorta basvurunuza delil olarak eklenecektir.
                </div>
                <div style={{display:'flex',gap:12}}>
                  <button onClick={() => setBasvuruModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>Iptal</button>
                  <button onClick={basvur} style={{flex:2,background:'#1565c0',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Teklif Talep Et</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
