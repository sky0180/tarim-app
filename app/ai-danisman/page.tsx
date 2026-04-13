'use client'
import { useState, useRef, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import AdBanner from '@/components/ui/AdBanner'
import Link from 'next/link'

type Msg = { role: 'user'|'assistant', content: string }

const HIZLI = [
  'Domateslerim neden sariyor?',
  'Haftalik sulama programi nasil olmali?',
  'Organik gubre onerileri neler?',
  'Yaprak bitlerine karsi ne yapabilirim?',
  'Biber hasadi ne zaman yapilmali?',
]

export default function AiDanismanPage() {
  const [mesajlar, setMesajlar] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [isPro, setIsPro] = useState(false)
  const [model, setModel] = useState('')
  const altRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: p } = await supabase.from('profiles').select('is_pro').eq('id', data.user.id).single()
      setIsPro(p?.is_pro || false)
    })
  }, [])

  useEffect(() => { altRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [mesajlar])

  const gonder = async (soru?: string) => {
    const metin = soru || input.trim()
    if (!metin || yukleniyor) return
    const yeni: Msg[] = [...mesajlar, { role: 'user', content: metin }]
    setMesajlar(yeni); setInput(''); setYukleniyor(true)
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mesaj: metin, gecmis: mesajlar }),
      })
      const json = await res.json()
      setMesajlar([...yeni, { role: 'assistant', content: json.cevap }])
      setModel(json.model || '')
    } catch {
      setMesajlar([...yeni, { role: 'assistant', content: 'Baglanti hatasi.' }])
    }
    setYukleniyor(false)
  }

  return (
    <div style={{display:'flex',flexDirection:'column',height:'calc(100vh - 60px)'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
        <div>
          <h2 style={{fontSize:22,fontWeight:'bold',color:'#2f3d22',margin:0}}>AI Danisman</h2>
          {model && <p style={{fontSize:12,color:'#888',margin:'2px 0 0'}}>{model==='claude'?'Claude (Pro)':model==='gemini'?'Gemini (Ucretsiz)':''}</p>}
        </div>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <Link href="/foto-analiz" style={{background:'#e8f5e9',color:'#2e7d32',borderRadius:10,padding:'7px 14px',textDecoration:'none',fontSize:13,fontWeight:500}}>
            📷 Foto Analiz
          </Link>
          {!isPro && (
            <Link href="/pro" style={{background:'#e65100',color:'white',borderRadius:10,padding:'7px 14px',textDecoration:'none',fontSize:13,fontWeight:600}}>
              ⭐ Pro
            </Link>
          )}
        </div>
      </div>

      {!isPro && (
        <AdBanner slot="1234567890" style={{marginBottom:12}} />
      )}

      <div style={{flex:1,overflowY:'auto',paddingBottom:12}}>
        {mesajlar.length === 0 && (
          <div style={{textAlign:'center',padding:'30px 20px'}}>
            <span style={{fontSize:48,display:'block',marginBottom:10}}>🌿</span>
            <h3 style={{color:'#2f3d22',marginBottom:6,fontSize:18}}>
              {isPro ? 'Claude ile Tarim Danismani' : 'Gemini ile Tarim Danismani'}
            </h3>
            <p style={{color:'#888',fontSize:13,marginBottom:20}}>
              {isPro ? 'Pro uye oldugunuz icin en guçlu AI ile konusuyorsunuz' : 'Ucretsiz plan - Gemini AI'}
            </p>
            <div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center'}}>
              {HIZLI.map(s => (
                <button key={s} onClick={() => gonder(s)}
                  style={{background:'white',border:'1px solid #ddd',borderRadius:20,padding:'9px 16px',cursor:'pointer',fontSize:13,color:'#547136'}}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {mesajlar.map((m, i) => (
          <div key={i} style={{display:'flex',justifyContent:m.role==='user'?'flex-end':'flex-start',marginBottom:10,alignItems:'flex-end',gap:8}}>
            {m.role==='assistant' && (
              <div style={{width:32,height:32,background:'#547136',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}>
                {isPro ? '🤖' : '✨'}
              </div>
            )}
            <div style={{maxWidth:'72%',padding:'11px 15px',borderRadius:m.role==='user'?'18px 18px 4px 18px':'18px 18px 18px 4px',background:m.role==='user'?'#547136':'white',color:m.role==='user'?'white':'#333',border:m.role==='assistant'?'1px solid #eee':'none',fontSize:14,lineHeight:1.6,whiteSpace:'pre-wrap'}}>
              {m.content}
            </div>
          </div>
        ))}

        {yukleniyor && (
          <div style={{display:'flex',gap:8,marginBottom:10,alignItems:'flex-end'}}>
            <div style={{width:32,height:32,background:'#547136',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16}}>
              {isPro ? '🤖' : '✨'}
            </div>
            <div style={{background:'white',border:'1px solid #eee',borderRadius:'18px 18px 18px 4px',padding:'13px 16px'}}>
              <div style={{display:'flex',gap:4}}>
                {[0,1,2].map(i => <div key={i} style={{width:8,height:8,background:'#547136',borderRadius:'50%',opacity:0.6,animation:'bounce 1.2s '+i*0.2+'s infinite'}} />)}
              </div>
            </div>
          </div>
        )}
        <div ref={altRef} />
      </div>

      <div style={{display:'flex',gap:10,paddingTop:10}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&gonder()}
          placeholder="Sorunuzu yazin..."
          style={{flex:1,border:'1px solid #ddd',borderRadius:14,padding:'11px 16px',fontSize:14,outline:'none'}} />
        <button onClick={() => gonder()} disabled={!input.trim()||yukleniyor}
          style={{background:input.trim()&&!yukleniyor?'#547136':'#ccc',color:'white',border:'none',borderRadius:14,padding:'11px 18px',cursor:input.trim()&&!yukleniyor?'pointer':'default',fontSize:18,transition:'background 0.2s'}}>
          ➤
        </button>
      </div>
      <style>{`@keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-6px)}}`}</style>
    </div>
  )
}
