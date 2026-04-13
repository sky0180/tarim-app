'use client'
import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function FotoAnalizPage() {
  const [isPro, setIsPro] = useState(false)
  const [loading, setLoading] = useState(true)
  const [analiz, setAnaliz] = useState('')
  const [analizYukleniyor, setAnalizYukleniyor] = useState(false)
  const [onizleme, setOnizleme] = useState('')
  const [model, setModel] = useState('')
  const [soru, setSoru] = useState('Bu bitkide ne gibi sorunlar var? Hastalik, beslenme eksikligi veya zararlı var mi?')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: p } = await supabase.from('profiles').select('is_pro').eq('id', data.user.id).single()
      setIsPro(p?.is_pro || false)
      setLoading(false)
    })
  }, [])

  const analizeEt = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) { alert('Max 10MB'); return }
    setAnaliz('')
    setAnalizYukleniyor(true)
    setOnizleme(URL.createObjectURL(file))

    const fd = new FormData()
    fd.append('foto', file)
    fd.append('soru', soru)

    try {
      const res = await fetch('/api/foto-analiz', { method: 'POST', body: fd })
      const json = await res.json()
      if (json.error) throw new Error(json.error)
      setAnaliz(json.analiz)
      setModel(json.model)
    } catch (err: any) {
      setAnaliz('Hata: ' + err.message)
    }
    setAnalizYukleniyor(false)
  }

  const SORULAR = [
    'Bu bitkide ne gibi sorunlar var?',
    'Hastalik veya mantar enfeksiyonu var mi?',
    'Beslenme eksikligi isaretleri var mi?',
    'Zararlı bocek veya hasar var mi?',
    'Bu bitki hasat icin hazir mi?',
  ]

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:20}}>
        <div>
          <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',margin:0}}>Fotograf ile AI Analiz</h2>
          <p style={{color:'#888',fontSize:14,margin:'4px 0 0'}}>Bitki fotografini yukle, AI hastalik ve sorunlari tespit etsin</p>
        </div>
        <div style={{background:isPro?'#fff8e1':'#f0fdf4',border:'1px solid',borderColor:isPro?'#ffe0b2':'#bbf7d0',borderRadius:12,padding:'8px 16px',textAlign:'right'}}>
          <p style={{margin:0,fontSize:13,fontWeight:600,color:isPro?'#f57f17':'#166534'}}>
            {isPro ? '⭐ Claude Vision (Pro)' : '🆓 Gemini Vision (Ucretsiz)'}
          </p>
          {!isPro && <p style={{margin:'2px 0 0',fontSize:11,color:'#888'}}>Pro ile daha detayli analiz</p>}
        </div>
      </div>

      {!isPro && (
        <div style={{background:'linear-gradient(135deg,#fff8e1,#fff3e0)',border:'1px solid #ffe0b2',borderRadius:14,padding:16,marginBottom:16,display:'flex',alignItems:'center',gap:12}}>
          <span style={{fontSize:24}}>⭐</span>
          <div style={{flex:1}}>
            <p style={{margin:0,fontWeight:600,color:'#e65100',fontSize:14}}>Pro ile Claude Vision kullanin</p>
            <p style={{margin:'2px 0 0',fontSize:13,color:'#f57f17'}}>Daha hassas teshis, detayli tedavi onerileri, hasat analizi</p>
          </div>
          <Link href="/pro" style={{background:'#e65100',color:'white',borderRadius:10,padding:'8px 18px',textDecoration:'none',fontSize:13,fontWeight:600,flexShrink:0}}>
            Pro Ol
          </Link>
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
        <div>
          <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:14}}>
            <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>Soru Secin veya Yazin</h3>
            <div style={{display:'flex',flexDirection:'column',gap:6,marginBottom:12}}>
              {SORULAR.map(s => (
                <button key={s} onClick={() => setSoru(s)}
                  style={{padding:'9px 14px',borderRadius:10,border:'1px solid',borderColor:soru===s?'#547136':'#ddd',background:soru===s?'#f1f8e9':'white',cursor:'pointer',fontSize:13,textAlign:'left',color:soru===s?'#2f3d22':'#555',fontWeight:soru===s?600:400}}>
                  {s}
                </button>
              ))}
            </div>
            <textarea value={soru} onChange={e=>setSoru(e.target.value)} rows={2}
              style={{width:'100%',border:'1px solid #ddd',borderRadius:10,padding:'10px 12px',fontSize:13,boxSizing:'border-box',outline:'none',resize:'none'}} />
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={e=>{e.preventDefault();(e.currentTarget as any).style.borderColor='#547136'}}
            onDragLeave={e=>{(e.currentTarget as any).style.borderColor='#ddd'}}
            onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)analizeEt(f)}}
            style={{border:'2px dashed #ddd',borderRadius:16,padding:30,textAlign:'center',cursor:'pointer',background:'white',transition:'border-color 0.2s'}}>
            <span style={{fontSize:48,display:'block',marginBottom:12}}>📷</span>
            <p style={{fontWeight:600,color:'#2f3d22',margin:'0 0 6px'}}>Fotograf Yukle</p>
            <p style={{fontSize:13,color:'#888',margin:0}}>Surukle birak veya tikla · JPG, PNG · Max 10MB</p>
          </div>
          <input ref={inputRef} type="file" accept="image/*" style={{display:'none'}}
            onChange={e=>{const f=e.target.files?.[0];if(f)analizeEt(f)}} />
        </div>

        <div>
          {onizleme && (
            <div style={{marginBottom:14}}>
              <img src={onizleme} alt="Analiz" style={{width:'100%',borderRadius:16,maxHeight:280,objectFit:'cover',display:'block'}} />
            </div>
          )}

          {analizYukleniyor && (
            <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:30,textAlign:'center'}}>
              <div style={{display:'flex',gap:6,justifyContent:'center',marginBottom:12}}>
                {[0,1,2].map(i => (
                  <div key={i} style={{width:10,height:10,background:'#547136',borderRadius:'50%',opacity:0.6,animation:'bounce 1s '+i*0.2+'s infinite'}} />
                ))}
              </div>
              <p style={{color:'#666',fontSize:14,margin:0}}>{isPro ? 'Claude' : 'Gemini'} analiz yapiyor...</p>
            </div>
          )}

          {analiz && !analizYukleniyor && (
            <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:14}}>
                <span style={{fontSize:24}}>{isPro ? '🤖' : '✨'}</span>
                <div>
                  <p style={{margin:0,fontWeight:700,fontSize:15,color:'#2f3d22'}}>AI Analiz Sonucu</p>
                  <p style={{margin:'1px 0 0',fontSize:12,color:'#888'}}>{model === 'claude-vision' ? 'Claude Vision (Pro)' : 'Gemini Vision'}</p>
                </div>
              </div>
              <div style={{fontSize:14,color:'#333',lineHeight:1.7,whiteSpace:'pre-wrap'}}>
                {analiz}
              </div>
              <div style={{marginTop:14,paddingTop:14,borderTop:'1px solid #f0f0f0',display:'flex',gap:10}}>
                <Link href="/teshis" style={{background:'#f0f0f0',color:'#555',borderRadius:8,padding:'8px 14px',textDecoration:'none',fontSize:13}}>
                  Hastalik Teshis
                </Link>
                <Link href="/ai-danisman" style={{background:'#547136',color:'white',borderRadius:8,padding:'8px 14px',textDecoration:'none',fontSize:13}}>
                  AI Danismanına Sor
                </Link>
              </div>
            </div>
          )}

          {!onizleme && !analizYukleniyor && (
            <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20}}>
              <h3 style={{margin:'0 0 12px',fontSize:15,fontWeight:600}}>Neler tespit edilir?</h3>
              {[
                {i:'🦠',l:'Mantar hastaliklari',a:'Alternaria, Botrytis, Septoria'},
                {i:'🐛',l:'Zararlı bocekler',a:'Yaprak biti, kirmizi orumcek, beyaz sinek'},
                {i:'🟡',l:'Beslenme eksikligi',a:'Azot, demir, magnezyum eksikligi'},
                {i:'🌡️',l:'Cevresel stres',a:'Don zarari, yanma, su stresi'},
                {i:'🌾',l:'Olgunlasma durumu',a:'Hasat icin hazir mi?'},
              ].map(({i,l,a}) => (
                <div key={l} style={{display:'flex',gap:10,padding:'8px 0',borderBottom:'1px solid #f5f5f5'}}>
                  <span style={{fontSize:20,flexShrink:0}}>{i}</span>
                  <div>
                    <p style={{margin:0,fontWeight:500,fontSize:14}}>{l}</p>
                    <p style={{margin:'1px 0 0',fontSize:12,color:'#888'}}>{a}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-6px)}}`}</style>
    </div>
  )
}
