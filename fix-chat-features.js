const fs = require('fs')

function yaz(yol, icerik) {
  const klasor = yol.split('/').slice(0, -1).join('/')
  if (klasor) fs.mkdirSync(klasor, { recursive: true })
  fs.writeFileSync(yol, icerik, 'utf8')
  console.log('OK:', yol)
}

// ─── 1. CHAT SQL ──────────────────────────────────────────────────────────────
yaz('supabase/chat.sql', `-- Kullaniciler arasi sohbet
-- Supabase SQL Editor'de calistirin

-- Sohbet odalari (DM veya grup)
CREATE TABLE IF NOT EXISTS public.chat_odalar (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tip         text NOT NULL DEFAULT 'dm', -- 'dm' veya 'grup'
  ad          text, -- grup sohbetleri icin
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Oda uyeleri
CREATE TABLE IF NOT EXISTS public.chat_uyeler (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  oda_id      uuid NOT NULL REFERENCES public.chat_odalar(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE(oda_id, user_id)
);

-- Mesajlar
CREATE TABLE IF NOT EXISTS public.chat_mesajlar (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  oda_id      uuid NOT NULL REFERENCES public.chat_odalar(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  icerik      text NOT NULL,
  okundu      boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.chat_odalar  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_uyeler  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_mesajlar ENABLE ROW LEVEL SECURITY;

-- Kendi oda uyeligini gor
CREATE POLICY "Kendi odasini gor" ON public.chat_odalar
  FOR SELECT USING (
    id IN (SELECT oda_id FROM public.chat_uyeler WHERE user_id = auth.uid())
  );

-- Oda uyeleri
CREATE POLICY "Oda uyelerini gor" ON public.chat_uyeler
  FOR SELECT USING (
    oda_id IN (SELECT oda_id FROM public.chat_uyeler WHERE user_id = auth.uid())
  );
CREATE POLICY "Odaya katil" ON public.chat_uyeler
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Mesajlar
CREATE POLICY "Oda mesajlarini gor" ON public.chat_mesajlar
  FOR SELECT USING (
    oda_id IN (SELECT oda_id FROM public.chat_uyeler WHERE user_id = auth.uid())
  );
CREATE POLICY "Mesaj gonder" ON public.chat_mesajlar
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND
    oda_id IN (SELECT oda_id FROM public.chat_uyeler WHERE user_id = auth.uid())
  );

-- Realtime icin
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_mesajlar;

-- Indexler
CREATE INDEX idx_chat_mesajlar_oda ON public.chat_mesajlar(oda_id, created_at DESC);
CREATE INDEX idx_chat_uyeler_user  ON public.chat_uyeler(user_id);
`)

// ─── 2. SOHBET SAYFASI ────────────────────────────────────────────────────────
yaz('app/sohbet/page.tsx', `'use client'
import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

type Mesaj = {
  id: string
  user_id: string
  icerik: string
  created_at: string
  profiles?: { ad_soyad: string | null; email: string }
}

type Oda = {
  id: string
  tip: string
  ad: string | null
  karsi_kullanici?: { ad_soyad: string | null; email: string }
  son_mesaj?: string
}

export default function SohbetPage() {
  const [userId, setUserId] = useState('')
  const [odalar, setOdalar] = useState<Oda[]>([])
  const [aktifOda, setAktifOda] = useState<Oda | null>(null)
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([])
  const [yeniMesaj, setYeniMesaj] = useState('')
  const [loading, setLoading] = useState(true)
  const [mesajYukleniyor, setMesajYukleniyor] = useState(false)
  const [yeniSohbet, setYeniSohbet] = useState(false)
  const [hedefEmail, setHedefEmail] = useState('')
  const [aramaYukleniyor, setAramaYukleniyor] = useState(false)
  const [aramaHata, setAramaHata] = useState('')
  const altRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      await odalariYukle(data.user.id)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    altRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mesajlar])

  // Realtime abonelik
  useEffect(() => {
    if (!aktifOda) return
    const kanal = supabase
      .channel('mesajlar_' + aktifOda.id)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_mesajlar',
        filter: 'oda_id=eq.' + aktifOda.id,
      }, async (payload) => {
        const yeni = payload.new as any
        // Gönderen profilini al
        const { data: profil } = await supabase
          .from('profiles').select('ad_soyad,email').eq('id', yeni.user_id).single()
        setMesajlar(prev => [...prev, { ...yeni, profiles: profil }])
      })
      .subscribe()

    return () => { supabase.removeChannel(kanal) }
  }, [aktifOda?.id])

  const odalariYukle = async (uid: string) => {
    try {
      const { data: uyeOdalar } = await supabase
        .from('chat_uyeler').select('oda_id').eq('user_id', uid)
      const odaIds = (uyeOdalar || []).map((u: any) => u.oda_id)
      if (!odaIds.length) return

      const { data: odaListesi } = await supabase
        .from('chat_odalar').select('*').in('id', odaIds)

      // Her oda için karşı kullanıcıyı bul
      const zengin = await Promise.all((odaListesi || []).map(async (oda: any) => {
        const { data: uyeler } = await supabase
          .from('chat_uyeler').select('user_id').eq('oda_id', oda.id)
        const karsi = (uyeler || []).find((u: any) => u.user_id !== uid)
        let karsiProfil = null
        if (karsi) {
          const { data: p } = await supabase.from('profiles').select('ad_soyad,email').eq('id', karsi.user_id).single()
          karsiProfil = p
        }
        const { data: sonM } = await supabase
          .from('chat_mesajlar').select('icerik').eq('oda_id', oda.id).order('created_at', { ascending: false }).limit(1)
        return { ...oda, karsi_kullanici: karsiProfil, son_mesaj: sonM?.[0]?.icerik }
      }))

      setOdalar(zengin)
    } catch {}
  }

  const odaAc = async (oda: Oda) => {
    setAktifOda(oda)
    setMesajYukleniyor(true)
    const { data } = await supabase
      .from('chat_mesajlar')
      .select('*, profiles(ad_soyad, email)')
      .eq('oda_id', oda.id)
      .order('created_at')
    setMesajlar(data || [])
    setMesajYukleniyor(false)
  }

  const mesajGonder = async () => {
    if (!yeniMesaj.trim() || !aktifOda) return
    const icerik = yeniMesaj.trim()
    setYeniMesaj('')
    await supabase.from('chat_mesajlar').insert({
      oda_id: aktifOda.id, user_id: userId, icerik
    })
  }

  const yeniSohbetBaslat = async () => {
    if (!hedefEmail.trim()) return
    setAramaYukleniyor(true)
    setAramaHata('')
    try {
      // Hedef kullanıcıyı bul
      const { data: hedef } = await supabase
        .from('profiles').select('id,ad_soyad,email').eq('email', hedefEmail.trim()).single()

      if (!hedef) { setAramaHata('Bu email ile kayitli kullanici bulunamadi.'); setAramaYukleniyor(false); return }
      if (hedef.id === userId) { setAramaHata('Kendinizle sohbet edemezsiniz.'); setAramaYukleniyor(false); return }

      // Mevcut DM var mı kontrol et
      const { data: benimOdalar } = await supabase.from('chat_uyeler').select('oda_id').eq('user_id', userId)
      const { data: hedefOdalar } = await supabase.from('chat_uyeler').select('oda_id').eq('user_id', hedef.id)
      const benimIdler = (benimOdalar || []).map((u: any) => u.oda_id)
      const hedefIdler = (hedefOdalar || []).map((u: any) => u.oda_id)
      const ortak = benimIdler.filter((id: string) => hedefIdler.includes(id))

      let odaId = ortak[0]
      if (!odaId) {
        // Yeni oda oluştur
        const { data: yeniOda } = await supabase
          .from('chat_odalar').insert({ tip: 'dm' }).select().single()
        odaId = yeniOda.id
        await supabase.from('chat_uyeler').insert([
          { oda_id: odaId, user_id: userId },
          { oda_id: odaId, user_id: hedef.id },
        ])
      }

      setHedefEmail('')
      setYeniSohbet(false)
      await odalariYukle(userId)
      // Oda nesnesini bul ve aç
      const bulunan: Oda = { id: odaId, tip: 'dm', ad: null, karsi_kullanici: hedef }
      odaAc(bulunan)
    } catch (err: any) {
      setAramaHata('Hata olustu: ' + err.message)
    }
    setAramaYukleniyor(false)
  }

  const saatFormatla = (tarih: string) => {
    const d = new Date(tarih)
    return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
  }

  const odaAdi = (oda: Oda) =>
    oda.karsi_kullanici?.ad_soyad || oda.karsi_kullanici?.email || oda.ad || 'Sohbet'

  const odaHarfi = (oda: Oda) =>
    (oda.karsi_kullanici?.ad_soyad || oda.karsi_kullanici?.email || '?')[0].toUpperCase()

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div style={{display:'flex',height:'calc(100vh - 32px)',gap:0,background:'white',borderRadius:20,border:'1px solid #eee',overflow:'hidden'}}>

      {/* SOL: Sohbet listesi */}
      <div style={{width:280,borderRight:'1px solid #f0f0f0',display:'flex',flexDirection:'column',flexShrink:0}}>
        <div style={{padding:'16px 16px 12px',borderBottom:'1px solid #f0f0f0',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <h3 style={{margin:0,fontSize:16,fontWeight:700,color:'#2f3d22'}}>💬 Sohbetler</h3>
          <button onClick={()=>setYeniSohbet(true)}
            style={{background:'#547136',color:'white',border:'none',borderRadius:8,width:30,height:30,cursor:'pointer',fontSize:18,display:'flex',alignItems:'center',justifyContent:'center'}}>+</button>
        </div>

        {/* Yeni sohbet başlat */}
        {yeniSohbet && (
          <div style={{padding:12,borderBottom:'1px solid #f0f0f0',background:'#f8fdf5'}}>
            <p style={{fontSize:12,fontWeight:600,color:'#547136',margin:'0 0 8px'}}>Yeni Sohbet</p>
            <input value={hedefEmail} onChange={e=>setHedefEmail(e.target.value)}
              placeholder="kullanici@email.com"
              onKeyDown={e=>e.key==='Enter'&&yeniSohbetBaslat()}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:8,padding:'8px 10px',fontSize:13,outline:'none',boxSizing:'border-box',marginBottom:6}} />
            {aramaHata && <p style={{fontSize:12,color:'#c62828',margin:'0 0 6px'}}>{aramaHata}</p>}
            <div style={{display:'flex',gap:6}}>
              <button onClick={yeniSohbetBaslat} disabled={aramaYukleniyor||!hedefEmail}
                style={{flex:1,background:'#547136',color:'white',border:'none',borderRadius:8,padding:'7px',cursor:'pointer',fontSize:12,fontWeight:600}}>
                {aramaYukleniyor?'Araniyor...':'Sohbet Baslat'}
              </button>
              <button onClick={()=>{setYeniSohbet(false);setAramaHata('');setHedefEmail('')}}
                style={{background:'#f0f0f0',border:'none',borderRadius:8,padding:'7px 10px',cursor:'pointer',fontSize:12}}>✕</button>
            </div>
          </div>
        )}

        {/* Oda listesi */}
        <div style={{flex:1,overflowY:'auto'}}>
          {odalar.length === 0 ? (
            <div style={{textAlign:'center',padding:30}}>
              <p style={{fontSize:32,margin:'0 0 8px'}}>💬</p>
              <p style={{color:'#888',fontSize:13}}>Henuz sohbet yok.</p>
              <p style={{color:'#aaa',fontSize:12}}>+ butonuna basin</p>
            </div>
          ) : odalar.map(oda=>(
            <div key={oda.id} onClick={()=>odaAc(oda)}
              style={{display:'flex',alignItems:'center',gap:10,padding:'12px 14px',cursor:'pointer',background:aktifOda?.id===oda.id?'#f0f8eb':'transparent',borderBottom:'1px solid #f8f8f8',transition:'background 0.15s'}}>
              <div style={{width:40,height:40,background:'#547136',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:16,fontWeight:'bold',flexShrink:0}}>
                {odaHarfi(oda)}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <p style={{margin:0,fontWeight:600,fontSize:14,color:'#2f3d22'}}>{odaAdi(oda)}</p>
                {oda.son_mesaj && <p style={{margin:'2px 0 0',fontSize:12,color:'#888',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{oda.son_mesaj}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SAĞ: Mesajlar */}
      <div style={{flex:1,display:'flex',flexDirection:'column'}}>
        {!aktifOda ? (
          <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',color:'#888'}}>
            <p style={{fontSize:48,margin:'0 0 12px'}}>💬</p>
            <p style={{fontSize:16,fontWeight:500,color:'#555'}}>Bir sohbet secin</p>
            <p style={{fontSize:14,color:'#aaa'}}>veya + ile yeni sohbet baslatın</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{padding:'14px 20px',borderBottom:'1px solid #f0f0f0',display:'flex',alignItems:'center',gap:12,background:'white'}}>
              <div style={{width:36,height:36,background:'#547136',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:'bold',flexShrink:0}}>
                {odaHarfi(aktifOda)}
              </div>
              <div>
                <p style={{margin:0,fontWeight:700,fontSize:15,color:'#2f3d22'}}>{odaAdi(aktifOda)}</p>
                <p style={{margin:0,fontSize:11,color:'#888'}}>Cevrimici</p>
              </div>
            </div>

            {/* Mesajlar */}
            <div style={{flex:1,overflowY:'auto',padding:'16px 20px',background:'#f8f9fa',display:'flex',flexDirection:'column',gap:8}}>
              {mesajYukleniyor ? (
                <p style={{textAlign:'center',color:'#888',fontSize:14}}>Yukleniyor...</p>
              ) : mesajlar.length === 0 ? (
                <p style={{textAlign:'center',color:'#aaa',fontSize:14,marginTop:40}}>Henuz mesaj yok. Ilk mesaji siz gonderin! 👋</p>
              ) : mesajlar.map(m => {
                const benden = m.user_id === userId
                return (
                  <div key={m.id} style={{display:'flex',justifyContent:benden?'flex-end':'flex-start',alignItems:'flex-end',gap:8}}>
                    {!benden && (
                      <div style={{width:28,height:28,background:'#547136',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:12,fontWeight:'bold',flexShrink:0}}>
                        {(m.profiles?.ad_soyad||m.profiles?.email||'?')[0].toUpperCase()}
                      </div>
                    )}
                    <div style={{maxWidth:'65%'}}>
                      {!benden && <p style={{fontSize:11,color:'#888',margin:'0 0 2px 4px'}}>{m.profiles?.ad_soyad||m.profiles?.email}</p>}
                      <div style={{
                        padding:'10px 14px', borderRadius: benden?'18px 18px 4px 18px':'18px 18px 18px 4px',
                        background: benden?'#547136':'white',
                        color: benden?'white':'#333',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                        fontSize:14, lineHeight:1.5,
                      }}>
                        {m.icerik}
                      </div>
                      <p style={{fontSize:10,color:'#aaa',margin:'3px 4px 0',textAlign:benden?'right':'left'}}>
                        {saatFormatla(m.created_at)}
                      </p>
                    </div>
                  </div>
                )
              })}
              <div ref={altRef} />
            </div>

            {/* Mesaj gönder */}
            <div style={{padding:'12px 16px',borderTop:'1px solid #f0f0f0',display:'flex',gap:10,background:'white'}}>
              <input
                value={yeniMesaj}
                onChange={e=>setYeniMesaj(e.target.value)}
                onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&mesajGonder()}
                placeholder="Mesaj yaz... (Enter ile gonder)"
                style={{flex:1,border:'1px solid #e0e0e0',borderRadius:22,padding:'10px 18px',fontSize:14,outline:'none',background:'#f8f9fa'}}
              />
              <button onClick={mesajGonder} disabled={!yeniMesaj.trim()}
                style={{background:yeniMesaj.trim()?'#547136':'#ccc',color:'white',border:'none',borderRadius:'50%',width:42,height:42,cursor:yeniMesaj.trim()?'pointer':'default',fontSize:18,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,transition:'background 0.2s'}}>
                ➤
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
`)

// ─── 3. HASTALIK TEŞHİS ───────────────────────────────────────────────────────
yaz('app/teshis/page.tsx', `'use client'
import { useState } from 'react'

const BELIRTILER = [
  'Yaprak sararmasi', 'Yaprak kararması', 'Yaprak dökülmesi', 'Yaprakta leke',
  'Solgunluk', 'Çürüme', 'Böcek', 'Kabuklanma', 'Büyüme durması', 'Meyve çatlama',
  'Kök çürüklüğü', 'Toprak küflenmesi', 'Dal kuruma', 'Renk solgunluğu',
]

const TESHISLER: Record<string, { hastalik: string; neden: string; tedavi: string[]; onleme: string[] }[]> = {
  'Yaprak sararmasi': [
    {
      hastalik: 'Azot Eksikligi',
      neden: 'Toprakta azot yetersizligi, asidik toprak veya asiri sulama',
      tedavi: ['Azotlu gübre uygulayın (üre veya amonyum nitrat)', 'Toprak pH\'ını 6.0-7.0 arası tutun', 'Sulama sıklığını azaltın'],
      onleme: ['Düzenli gübreleme programı yapın', 'Toprak testi yaptırın', 'Organik kompost kullanın'],
    },
    {
      hastalik: 'Demir Eksikligi (Kloroz)',
      neden: 'Yüksek pH\'lı toprak demir alımını engeller',
      tedavi: ['Şelatlı demir (FeDTPA) uygulayın', 'Toprak pH\'ını düşürün (kükürt)', 'Yaprak gübrelemesi yapın'],
      onleme: ['pH\'ı 5.5-6.5 arası tutun', 'Asidik organik materyaller kullanın'],
    },
  ],
  'Yaprak kararması': [
    {
      hastalik: 'Alternaria Yaprak Yanıklığı',
      neden: 'Alternaria spp. mantarı, yüksek nem ve ılıman sıcaklık',
      tedavi: ['Bakırlı fungisit uygulayın', 'Hasta yaprakları toplayın', 'Hava sirkülasyonunu artırın'],
      onleme: ['Yaprakları ıslatmadan sulayın', 'Bitki aralarını açık tutun', 'Dayanıklı çeşit seçin'],
    },
  ],
  'Yaprakta leke': [
    {
      hastalik: 'Septoria Yaprak Lekesi',
      neden: 'Septoria lycopersici mantarı, serin ve yağışlı hava',
      tedavi: ['Mancoceb veya bakır fungisit', 'Alt yaprakları budayın', '7-10 günde bir ilaçlama'],
      onleme: ['Üstten sulamayı bırakın', 'Mulch uygulayın', 'Münavebe yapın'],
    },
    {
      hastalik: 'Örümcek Akarı Zararı',
      neden: 'Tetranychus urticae - sıcak ve kuru koşullarda çoğalır',
      tedavi: ['Akarisit ilaçla', 'Sabun su ile yıkayın', 'Doğal düşman (Phytoseiidae) bırakın'],
      onleme: ['Bağıl nemi artırın', 'Yabancı otları temizleyin'],
    },
  ],
  'Böcek': [
    {
      hastalik: 'Yaprak Biti (Afid)',
      neden: 'Sıcak hava, tek tip bitki yetiştirme',
      tedavi: ['Sabun-su karışımı (5ml/L) püskürtün', 'Neem yağı', 'Kimyasal: İmidakloprit'],
      onleme: ['Sarı tuzak kurut', 'Faydalı böcek (uğur böceği) bırakın', 'Münavebe yapın'],
    },
    {
      hastalik: 'Beyaz Sinek (Trialeurodes)',
      neden: 'Sera ortamı, yüksek nem',
      tedavi: ['Sarı yapışkan tuzak', 'Pyretrin ilaç', 'Encarsia formosa biyolojik kontrol'],
      onleme: ['Sera havalandırması', 'Hasattan sonra temizlik'],
    },
  ],
  'Çürüme': [
    {
      hastalik: 'Botrytis (Gri Küf)',
      neden: 'Botrytis cinerea - yüksek nem, düşük sıcaklık',
      tedavi: ['Hasta kısımları kesin', 'Iprodion veya Boscalid fungisit', 'Sıcaklığı 20-25°C tutun'],
      onleme: ['Hava sirkülasyonu sağlayın', 'Aşırı azot gübrelemeyin', 'Hasarlı yaprakları temizleyin'],
    },
  ],
  'Kök çürüklüğü': [
    {
      hastalik: 'Pythium Kök Çürüklüğü',
      neden: 'Aşırı sulama, kötü drenaj, soğuk toprak',
      tedavi: ['Metalaksil uygulayın', 'Sulamayı azaltın', 'Drenajı iyileştirin'],
      onleme: ['İyi drene olan toprak kullanın', 'Fide dip gübresi yapmayın', 'Hastalıklı toprağı sterilize edin'],
    },
  ],
}

export default function TeshisPage() {
  const [seciliBelirtiler, setSeciliBelirtiler] = useState<string[]>([])
  const [sonuclar, setSonuclar] = useState<any[]>([])
  const [arama, setArama] = useState('')

  const belirtiToggle = (b: string) => {
    setSeciliBelirtiler(prev =>
      prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b]
    )
    setSonuclar([])
  }

  const teshisYap = () => {
    const bulunan: any[] = []
    seciliBelirtiler.forEach(b => {
      const teshisler = TESHISLER[b] || []
      teshisler.forEach(t => {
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
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>🔬 Hastalık Teşhis</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Belirtileri seçin, olası hastalık ve tedaviyi öğrenin</p>

      {/* Belirti seçimi */}
      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:16}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
          <h3 style={{margin:0,fontSize:16,fontWeight:600}}>Belirtileri Seçin</h3>
          {seciliBelirtiler.length>0 && <button onClick={sifirla} style={{background:'none',border:'1px solid #ddd',borderRadius:8,padding:'5px 12px',cursor:'pointer',fontSize:12,color:'#666'}}>Temizle</button>}
        </div>
        <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
          {BELIRTILER.map(b=>(
            <button key={b} onClick={()=>belirtiToggle(b)}
              style={{padding:'8px 16px',borderRadius:20,border:'1px solid',borderColor:seciliBelirtiler.includes(b)?'#c62828':'#ddd',background:seciliBelirtiler.includes(b)?'#ffebee':'white',color:seciliBelirtiler.includes(b)?'#c62828':'#555',cursor:'pointer',fontSize:13,fontWeight:seciliBelirtiler.includes(b)?600:400}}>
              {seciliBelirtiler.includes(b)?'✓ ':''}{b}
            </button>
          ))}
        </div>

        {seciliBelirtiler.length>0 && (
          <button onClick={teshisYap}
            style={{marginTop:16,background:'#c62828',color:'white',border:'none',borderRadius:12,padding:'12px 28px',cursor:'pointer',fontSize:15,fontWeight:600}}>
            🔬 Teşhis Yap ({seciliBelirtiler.length} belirti)
          </button>
        )}
      </div>

      {/* Sonuçlar */}
      {sonuclar.length > 0 && (
        <div>
          <h3 style={{fontSize:18,fontWeight:600,color:'#c62828',marginBottom:14}}>
            ⚠️ Olası Hastalıklar ({sonuclar.length} sonuç)
          </h3>
          {sonuclar.map((t,i)=>(
            <div key={i} style={{background:'white',borderRadius:16,border:'1px solid #ffcdd2',padding:20,marginBottom:12}}>
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
                <span style={{fontSize:24}}>🦠</span>
                <div>
                  <h4 style={{margin:0,fontSize:16,fontWeight:700,color:'#c62828'}}>{t.hastalik}</h4>
                  <p style={{margin:'2px 0 0',fontSize:13,color:'#888'}}>Belirti: {t.belirti}</p>
                </div>
              </div>
              <div style={{background:'#fff8e1',borderRadius:10,padding:12,marginBottom:12}}>
                <p style={{fontSize:13,fontWeight:600,color:'#e65100',margin:'0 0 4px'}}>📌 Neden olur?</p>
                <p style={{fontSize:13,color:'#555',margin:0}}>{t.neden}</p>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div style={{background:'#ffebee',borderRadius:10,padding:12}}>
                  <p style={{fontSize:13,fontWeight:600,color:'#c62828',margin:'0 0 8px'}}>💊 Tedavi</p>
                  {t.tedavi.map((ted: string)=>(
                    <p key={ted} style={{fontSize:12,color:'#555',margin:'3px 0',display:'flex',gap:6}}>
                      <span>•</span>{ted}
                    </p>
                  ))}
                </div>
                <div style={{background:'#e8f5e9',borderRadius:10,padding:12}}>
                  <p style={{fontSize:13,fontWeight:600,color:'#2e7d32',margin:'0 0 8px'}}>🛡️ Önleme</p>
                  {t.onleme.map((on: string)=>(
                    <p key={on} style={{fontSize:12,color:'#555',margin:'3px 0',display:'flex',gap:6}}>
                      <span>•</span>{on}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {seciliBelirtiler.length>0 && sonuclar.length===0 && (
        <div style={{textAlign:'center',padding:30,background:'#fffde7',borderRadius:16,border:'1px solid #fff9c4'}}>
          <p style={{color:'#f57f17',fontSize:14}}>Seçilen belirtiler için veritabanında kayıt bulunamadı. AI Danışman'a sorun!</p>
        </div>
      )}

      {/* Genel bilgiler */}
      <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:16,padding:20,marginTop:16}}>
        <h3 style={{margin:'0 0 12px',fontSize:15,fontWeight:600,color:'#166534'}}>💡 Genel İpuçları</h3>
        {[
          'Hastalıkları erken teşhis etmek tedaviyi kolaylaştırır.',
          'Kimyasal ilaçlamadan önce biyolojik yöntemleri deneyin.',
          'Hastalıklı bitki parçalarını kompostlamayın — yakın veya gömün.',
          'Münavebe (crop rotation) toprak kökenli hastalıkları önler.',
          'Stresli bitkiler hastalığa daha duyarlıdır — sulama ve beslenmeye dikkat edin.',
        ].map(tip=>(
          <p key={tip} style={{fontSize:13,color:'#555',margin:'5px 0',display:'flex',gap:6}}>
            <span style={{color:'#166534'}}>•</span>{tip}
          </p>
        ))}
      </div>
    </div>
  )
}
`)

// ─── 4. GÖREV ATAYICİSİ ──────────────────────────────────────────────────────
yaz('app/gorev/page.tsx', `'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function GorevPage() {
  const [userId, setUserId] = useState('')
  const [bahceler, setBahceler] = useState<any[]>([])
  const [gorevler, setGorevler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ baslik:'', aciklama:'', bahce_id:'', oncelik:'orta', son_tarih:'', atanan_email:'' })
  const [filtre, setFiltre] = useState<'hepsi'|'bekleyen'|'tamamlanan'>('bekleyen')
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}))

  const yukle = async (uid: string) => {
    // Görevleri operasyonlar tablosunu genişleterek simüle ediyoruz
    const supabase = createClient()
    const { data: ops } = await supabase
      .from('operasyonlar')
      .select('*,bahceler(ad)')
      .eq('user_id', uid)
      .order('tarih')
    setGorevler(ops || [])
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      const { data: b } = await supabase.from('bahceler').select('id,ad').eq('user_id', data.user.id)
      setBahceler(b || [])
      await yukle(data.user.id)
      setLoading(false)
    })
  }, [])

  const gorevEkle = async () => {
    if (!form.baslik || !form.bahce_id) { alert('Baslik ve bahce zorunlu'); return }
    const supabase = createClient()
    await supabase.from('operasyonlar').insert({
      user_id: userId, bahce_id: form.bahce_id,
      tip: 'diger', tarih: form.son_tarih || new Date().toISOString().split('T')[0],
      notlar: (form.aciklama ? form.aciklama + ' | ' : '') + form.baslik + (form.atanan_email?' | Atanan: '+form.atanan_email:''),
      tamamlandi: false,
    })
    setModal(false)
    setForm({ baslik:'', aciklama:'', bahce_id:'', oncelik:'orta', son_tarih:'', atanan_email:'' })
    await yukle(userId)
  }

  const tamamla = async (id: string) => {
    await createClient().from('operasyonlar').update({ tamamlandi: true }).eq('id', id)
    setGorevler(prev => prev.map(g => g.id===id ? {...g,tamamlandi:true} : g))
  }

  const sil = async (id: string) => {
    if (!confirm('Bu gorevi silmek istediginizden emin misiniz?')) return
    await createClient().from('operasyonlar').delete().eq('id', id)
    setGorevler(prev => prev.filter(g => g.id!==id))
  }

  const filtrelendi = gorevler.filter(g =>
    filtre === 'hepsi' ? true : filtre === 'bekleyen' ? !g.tamamlandi : g.tamamlandi
  )

  const bugun = new Date().toISOString().split('T')[0]
  const ONCELIK_RENK: any = { yuksek:'#ffebee', orta:'#fff8e1', dusuk:'#e8f5e9' }
  const ONCELIK_IKON: any = { yuksek:'🔴', orta:'🟡', dusuk:'🟢' }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>✅ Görev Yönetimi</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Operasyonları görev olarak takip edin</p>
        </div>
        <button onClick={()=>setModal(true)}
          style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
          + Yeni Görev
        </button>
      </div>

      {/* İstatistikler */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:20}}>
        {[
          {l:'Toplam',v:gorevler.length,bg:'#f5f5f5',c:'#333'},
          {l:'Bekleyen',v:gorevler.filter(g=>!g.tamamlandi).length,bg:'#fff8e1',c:'#e65100'},
          {l:'Tamamlanan',v:gorevler.filter(g=>g.tamamlandi).length,bg:'#e8f5e9',c:'#2e7d32'},
        ].map(k=>(
          <div key={k.l} style={{background:k.bg,borderRadius:14,padding:16,textAlign:'center'}}>
            <p style={{fontSize:28,fontWeight:'bold',color:k.c,margin:'0 0 4px'}}>{k.v}</p>
            <p style={{fontSize:13,color:'#666',margin:0}}>{k.l}</p>
          </div>
        ))}
      </div>

      {/* Filtreler */}
      <div style={{display:'flex',gap:8,marginBottom:16}}>
        {[{v:'bekleyen',l:'⏳ Bekleyen'},{v:'tamamlanan',l:'✅ Tamamlanan'},{v:'hepsi',l:'📋 Hepsi'}].map(({v,l})=>(
          <button key={v} onClick={()=>setFiltre(v as any)}
            style={{padding:'8px 16px',borderRadius:10,border:'none',cursor:'pointer',fontSize:13,background:filtre===v?'#547136':'#f0f0f0',color:filtre===v?'white':'#555',fontWeight:filtre===v?600:400}}>
            {l}
          </button>
        ))}
      </div>

      {/* Görev listesi */}
      {filtrelendi.length === 0 ? (
        <div style={{textAlign:'center',padding:60,background:'white',borderRadius:16,border:'1px solid #eee'}}>
          <p style={{fontSize:40,margin:'0 0 12px'}}>✅</p>
          <p style={{color:'#888'}}>Bu kategoride görev yok.</p>
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {filtrelendi.map(g=>{
            const gecikti = !g.tamamlandi && g.tarih < bugun
            return (
              <div key={g.id} style={{background:'white',borderRadius:14,border:'1px solid',borderColor:gecikti?'#ffcdd2':'#eee',padding:16,display:'flex',alignItems:'center',gap:12}}>
                <div style={{flex:1}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4}}>
                    <p style={{margin:0,fontWeight:600,fontSize:15,textDecoration:g.tamamlandi?'line-through':'none',color:g.tamamlandi?'#aaa':'#2f3d22'}}>{g.notlar?.split(' | ')[0]||g.tip}</p>
                    {gecikti && <span style={{background:'#ffebee',color:'#c62828',fontSize:11,padding:'2px 8px',borderRadius:10,fontWeight:600}}>GECİKTİ</span>}
                  </div>
                  <p style={{margin:0,fontSize:13,color:'#888'}}>
                    📅 {g.tarih} · 🌳 {g.bahceler?.ad}
                  </p>
                  {g.notlar?.includes('Atanan:') && (
                    <p style={{margin:'4px 0 0',fontSize:12,color:'#888'}}>
                      👤 {g.notlar.split('Atanan: ')[1]}
                    </p>
                  )}
                </div>
                <div style={{display:'flex',gap:8,flexShrink:0}}>
                  {!g.tamamlandi && (
                    <button onClick={()=>tamamla(g.id)} style={{background:'#e8f5e9',color:'#2e7d32',border:'none',borderRadius:8,padding:'8px 14px',cursor:'pointer',fontSize:13,fontWeight:500}}>✓ Tamamla</button>
                  )}
                  <button onClick={()=>sil(g.id)} style={{background:'#ffebee',color:'#c62828',border:'none',borderRadius:8,padding:'8px 12px',cursor:'pointer',fontSize:14}}>🗑️</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:480}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Yeni Görev</h3>
              <button onClick={()=>setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>✕</button>
            </div>
            {[
              {k:'baslik',l:'Görev Başlığı *',p:'Örn: Domates sulaması',t:'text'},
              {k:'atanan_email',l:'Atanan Kişi (email)',p:'isci@email.com',t:'email'},
              {k:'son_tarih',l:'Son Tarih',p:'',t:'date'},
            ].map(({k,l,p,t})=>(
              <div key={k} style={{marginBottom:12}}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>{l}</label>
                <input type={t} value={(form as any)[k]} onChange={set(k)} placeholder={p}
                  style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
              </div>
            ))}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Bahçe *</label>
                <select value={form.bahce_id} onChange={set('bahce_id')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                  <option value="">Seçin</option>
                  {bahceler.map(b=><option key={b.id} value={b.id}>{b.ad}</option>)}
                </select>
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Öncelik</label>
                <select value={form.oncelik} onChange={set('oncelik')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                  <option value="yuksek">🔴 Yüksek</option>
                  <option value="orta">🟡 Orta</option>
                  <option value="dusuk">🟢 Düşük</option>
                </select>
              </div>
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Açıklama</label>
              <textarea value={form.aciklama} onChange={set('aciklama')} placeholder="Detaylar..."
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',height:60,resize:'none'}} />
            </div>
            <div style={{display:'flex',gap:12}}>
              <button onClick={()=>setModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>İptal</button>
              <button onClick={gorevEkle} style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>✅ Görev Ekle</button>
            </div>
          </div>
        </div>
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
for (const d of ['sohbet','teshis','gorev']) {
  yaz(`app/${d}/layout.tsx`, layout)
}

// ─── 6. SOHBET İÇİN ÖZEL LAYOUT (tam ekran) ──────────────────────────────────
yaz('app/sohbet/layout.tsx', `import { Sidebar } from '@/components/layout/Sidebar'
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'hidden', background: '#f8f7f4' }}>
        <div style={{ padding: '16px', paddingTop: '70px', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }} className="main-content">
          {children}
        </div>
      </main>
      <style>{\`@media (min-width: 769px) { .main-content { padding-top: 16px !important; } }\`}</style>
    </div>
  )
}
`)

// ─── 7. SIDEBAR - TÜMÜ ────────────────────────────────────────────────────────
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
    { href:'/gorev',        i:'✅', l:'Gorev Yonetimi' },
    { href:'/takvim',       i:'📅', l:'Takvim' },
    { href:'/qr',           i:'🔲', l:'QR Kodlar' },
  ]},
  { grup:'TARIM', items:[
    { href:'/ekim-takvimi', i:'🗓️', l:'Ekim Takvimi' },
    { href:'/sulama',       i:'💧', l:'Sulama Rehberi' },
    { href:'/teshis',       i:'🔬', l:'Hastalik Teshis' },
    { href:'/pazar',        i:'📈', l:'Pazar Fiyatlari' },
    { href:'/market',       i:'🛒', l:'Tarim Marketi' },
  ]},
  { grup:'FINANS', items:[
    { href:'/finans',       i:'💰', l:'Finanslar' },
    { href:'/rapor',        i:'📊', l:'Raporlar' },
  ]},
  { grup:'ARACLAR', items:[
    { href:'/ai-danisman',  i:'✨', l:'AI Danisман' },
    { href:'/sohbet',       i:'💬', l:'Sohbet' },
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
          <div key={grup} style={{marginBottom:6}}>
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

console.log('\n✅ YENİ ÖZELLİKLER EKLENDI!')
console.log('')
console.log('1. 💬 Gerçek Zamanlı Sohbet')
console.log('   - Kullanıcılar arası DM (email ile kullanıcı bul)')
console.log('   - Supabase Realtime WebSocket entegrasyonu')
console.log('   - WhatsApp benzeri arayüz')
console.log('   ⚠️  Supabase > SQL Editor > supabase/chat.sql çalıştırın')
console.log('')
console.log('2. 🔬 Hastalık Teşhis')
console.log('   - 14 belirti, 8 hastalık, tedavi + önleme rehberi')
console.log('   - Belirti seçerek otomatik teşhis')
console.log('')
console.log('3. ✅ Görev Yönetimi')
console.log('   - Operasyonları görev olarak ata')
console.log('   - İşçiye atama, öncelik, son tarih')
console.log('   - Gecikmiş görev uyarısı')
console.log('')
console.log('Şimdi:')
console.log('  rmdir /s /q .next')
console.log('  npm run dev')
