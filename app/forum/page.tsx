'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const KATEGORI_RENK: Record<string, string> = {
  hastalik:'#ffebee', sulama:'#e3f2fd', gubre:'#e8f5e9',
  hasat:'#fff8e1', genel:'#f3e5f5', pazar:'#fff3e0'
}

export default function ForumPage() {
  const [konular, setKonular] = useState<any[]>([])
  const [userId, setUserId] = useState('')
  const [userProfil, setUserProfil] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [aktifKonu, setAktifKonu] = useState<any>(null)
  const [cevaplar, setCevaplar] = useState<any[]>([])
  const [form, setForm] = useState({ baslik:'', icerik:'', kategori:'genel' })
  const [yeniCevap, setYeniCevap] = useState('')
  const [filtre, setFiltre] = useState('hepsi')
  const set = (k: string) => (e: any) => setForm(f => ({ ...f, [k]: e.target.value }))

  const yukle = async () => {
    const supabase = createClient()
    try {
      const { data } = await supabase.from('forum_konular')
        .select('*, profiles(ad_soyad, email)')
        .order('created_at', { ascending: false })
      setKonular(data || [])
    } catch {
      // Tablo yoksa orn veri
      setKonular([
        { id:'1', baslik:'Domates yapraklari sariyor, ne yapmaliyim?', icerik:'Kuzey bahcedeki domateslerim sariyor.', kategori:'hastalik', begeni:12, created_at: new Date().toISOString(), profiles:{ ad_soyad:'Ahmet Y.', email:'a@a.com' } },
        { id:'2', baslik:'Bu yil sulama masraflarini nasil dusurdunuz?', icerik:'Damla sulama sistemine gectim.', kategori:'sulama', begeni:8, created_at: new Date().toISOString(), profiles:{ ad_soyad:'Fatma D.', email:'f@f.com' } },
        { id:'3', baslik:'Organik gubre onerileri', icerik:'Kimyasal kullanmak istemiyorum.', kategori:'gubre', begeni:15, created_at: new Date().toISOString(), profiles:{ ad_soyad:'Mehmet K.', email:'m@m.com' } },
      ])
    }
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      setUserId(data.user.id)
      const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
      setUserProfil(p)
      await yukle()
      setLoading(false)
    })
  }, [])

  const konuAc = async (konu: any) => {
    setAktifKonu(konu)
    const supabase = createClient()
    try {
      const { data } = await supabase.from('forum_cevaplar')
        .select('*, profiles(ad_soyad,email)')
        .eq('konu_id', konu.id)
        .order('created_at')
      setCevaplar(data || [])
    } catch { setCevaplar([]) }
  }

  const konuPaylas = async () => {
    if (!form.baslik || !form.icerik) { alert('Baslik ve icerik zorunlu'); return }
    const supabase = createClient()
    try {
      await supabase.from('forum_konular').insert({ user_id:userId, ...form })
    } catch {}
    setModal(false)
    setForm({ baslik:'', icerik:'', kategori:'genel' })
    await yukle()
  }

  const cevapGonder = async () => {
    if (!yeniCevap.trim() || !aktifKonu) return
    const supabase = createClient()
    try {
      await supabase.from('forum_cevaplar').insert({ konu_id:aktifKonu.id, user_id:userId, icerik:yeniCevap })
    } catch {}
    setCevaplar(prev => [...prev, { id:Date.now().toString(), icerik:yeniCevap, created_at:new Date().toISOString(), profiles:userProfil }])
    setYeniCevap('')
  }

  const filtrelendi = filtre === 'hepsi' ? konular : konular.filter(k => k.kategori === filtre)

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      {aktifKonu ? (
        <div>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:20}}>
            <button onClick={() => setAktifKonu(null)} style={{background:'#f0f0f0',border:'none',borderRadius:8,padding:'8px 12px',cursor:'pointer',fontSize:14}}>Geri</button>
            <h2 style={{fontSize:20,fontWeight:'bold',color:'#2f3d22',margin:0}}>{aktifKonu.baslik}</h2>
          </div>
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:14}}>
            <p style={{fontSize:15,color:'#333',lineHeight:1.6,margin:'0 0 12px'}}>{aktifKonu.icerik}</p>
            <p style={{fontSize:12,color:'#888',margin:0}}>{aktifKonu.profiles?.ad_soyad || aktifKonu.profiles?.email}</p>
          </div>
          <h3 style={{fontSize:16,fontWeight:600,marginBottom:12}}>Cevaplar ({cevaplar.length})</h3>
          {cevaplar.map(c => (
            <div key={c.id} style={{background:'white',borderRadius:12,border:'1px solid #eee',padding:16,marginBottom:8}}>
              <p style={{fontSize:14,color:'#333',margin:'0 0 8px',lineHeight:1.5}}>{c.icerik}</p>
              <p style={{fontSize:11,color:'#aaa',margin:0}}>{c.profiles?.ad_soyad || c.profiles?.email} · {new Date(c.created_at).toLocaleDateString('tr-TR')}</p>
            </div>
          ))}
          <div style={{display:'flex',gap:10,marginTop:16}}>
            <input value={yeniCevap} onChange={e=>setYeniCevap(e.target.value)} placeholder="Cevabinizi yazin..."
              onKeyDown={e=>e.key==='Enter'&&cevapGonder()}
              style={{flex:1,border:'1px solid #ddd',borderRadius:10,padding:'11px 14px',fontSize:14,outline:'none'}} />
            <button onClick={cevapGonder} disabled={!yeniCevap.trim()}
              style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
              Gonder
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
            <div>
              <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Topluluk Forumu</h2>
              <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Ciftcilerle bilgi paylasin</p>
            </div>
            <button onClick={() => setModal(true)}
              style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>
              + Konu Ac
            </button>
          </div>

          <div style={{display:'flex',gap:8,marginBottom:16,flexWrap:'wrap'}}>
            {['hepsi','hastalik','sulama','gubre','hasat','pazar','genel'].map(k => (
              <button key={k} onClick={() => setFiltre(k)}
                style={{padding:'7px 16px',borderRadius:20,border:'none',cursor:'pointer',fontSize:13,background:filtre===k?'#547136':'#f0f0f0',color:filtre===k?'white':'#555',textTransform:'capitalize'}}>
                {k}
              </button>
            ))}
          </div>

          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {filtrelendi.map(k => (
              <div key={k.id} onClick={() => konuAc(k)}
                style={{background:'white',borderRadius:14,border:'1px solid #eee',padding:18,cursor:'pointer',transition:'box-shadow 0.15s'}}>
                <div style={{display:'flex',alignItems:'flex-start',gap:12,marginBottom:8}}>
                  <span style={{background:KATEGORI_RENK[k.kategori]||'#f5f5f5',color:'#555',fontSize:11,padding:'3px 10px',borderRadius:20,fontWeight:600,flexShrink:0,textTransform:'capitalize'}}>{k.kategori}</span>
                  <h3 style={{margin:0,fontSize:15,fontWeight:600,color:'#2f3d22',flex:1}}>{k.baslik}</h3>
                </div>
                <p style={{fontSize:13,color:'#888',margin:'0 0 8px',lineHeight:1.5}}>{k.icerik.slice(0,120)}{k.icerik.length>120?'...':''}</p>
                <div style={{display:'flex',alignItems:'center',gap:12,fontSize:12,color:'#aaa'}}>
                  <span>{k.profiles?.ad_soyad || k.profiles?.email}</span>
                  <span>{new Date(k.created_at).toLocaleDateString('tr-TR')}</span>
                  <span style={{marginLeft:'auto'}}>❤️ {k.begeni}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:20}}>
          <div style={{background:'white',borderRadius:20,padding:24,width:'100%',maxWidth:520}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
              <h3 style={{margin:0,fontSize:18,fontWeight:'bold'}}>Yeni Konu</h3>
              <button onClick={() => setModal(false)} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#666'}}>x</button>
            </div>
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Kategori</label>
              <select value={form.kategori} onChange={set('kategori')} style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,outline:'none',background:'white'}}>
                {['genel','hastalik','sulama','gubre','hasat','pazar'].map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div style={{marginBottom:12}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Baslik</label>
              <input value={form.baslik} onChange={set('baslik')} placeholder="Sorunuzu veya konuyu yazin..."
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none'}} />
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#555',marginBottom:4}}>Icerik</label>
              <textarea value={form.icerik} onChange={set('icerik')} placeholder="Detaylari paylasın..." rows={5}
                style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:14,boxSizing:'border-box',outline:'none',resize:'vertical'}} />
            </div>
            <div style={{display:'flex',gap:12}}>
              <button onClick={() => setModal(false)} style={{flex:1,padding:'11px',border:'1px solid #ddd',borderRadius:10,background:'white',cursor:'pointer',fontSize:14}}>Iptal</button>
              <button onClick={konuPaylas} style={{flex:2,background:'#547136',color:'white',border:'none',borderRadius:10,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer'}}>Paylas</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
