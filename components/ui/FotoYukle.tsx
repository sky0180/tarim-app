'use client'
import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Props {
  bitkiId: string
  mevcutUrl: string | null
  onYuklendi?: (url: string) => void
}

export default function FotoYukle({ bitkiId, mevcutUrl, onYuklendi }: Props) {
  const [onizleme, setOnizleme] = useState<string|null>(mevcutUrl)
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const yukle = async (file: File) => {
    if (!file.type.startsWith('image/')) { setHata('Sadece gorsel dosyasi'); return }
    if (file.size > 5 * 1024 * 1024) { setHata('Max 5MB'); return }
    setYukleniyor(true)
    setHata('')

    // Anlık önizleme
    const localUrl = URL.createObjectURL(file)
    setOnizleme(localUrl)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const ext = file.name.split('.').pop()
    const yol = user.id + '/' + bitkiId + '_' + Date.now() + '.' + ext

    const { data, error } = await supabase.storage.from('bitki-fotolar').upload(yol, file, { contentType: file.type })
    if (error) { setHata(error.message); setYukleniyor(false); return }

    const { data: { publicUrl } } = supabase.storage.from('bitki-fotolar').getPublicUrl(data.path)
    
    // Bitkiye kaydet
    await supabase.from('bitkiler').update({ foto_url: publicUrl }).eq('id', bitkiId)
    
    setOnizleme(publicUrl)
    onYuklendi?.(publicUrl)
    setYukleniyor(false)
  }

  return (
    <div style={{marginBottom:20}}>
      {onizleme ? (
        <div style={{position:'relative',borderRadius:16,overflow:'hidden',border:'1px solid #eee'}}>
          <img src={onizleme} alt="Bitki" style={{width:'100%',height:220,objectFit:'cover',display:'block'}} />
          {yukleniyor && (
            <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.4)',display:'flex',alignItems:'center',justifyContent:'center'}}>
              <p style={{color:'white',fontSize:14}}>Yukleniyor...</p>
            </div>
          )}
          <button onClick={() => inputRef.current?.click()} style={{position:'absolute',bottom:12,right:12,background:'rgba(0,0,0,0.6)',color:'white',border:'none',borderRadius:8,padding:'8px 14px',cursor:'pointer',fontSize:13}}>
            📷 Degistir
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          style={{border:'2px dashed #ddd',borderRadius:16,height:160,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',cursor:'pointer',gap:8,background:'#fafafa'}}
          onDragOver={e=>{e.preventDefault();(e.currentTarget as any).style.borderColor='#547136'}}
          onDragLeave={e=>{(e.currentTarget as any).style.borderColor='#ddd'}}
          onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)yukle(f)}}
        >
          {yukleniyor ? <p style={{color:'#666',fontSize:14}}>Yukleniyor...</p> : (
            <>
              <span style={{fontSize:36}}>📷</span>
              <p style={{color:'#888',fontSize:14,margin:0}}>Fotograf yukle</p>
              <p style={{color:'#aaa',fontSize:12,margin:0}}>Surukle birak veya tikla · Max 5MB</p>
            </>
          )}
        </div>
      )}
      {hata && <p style={{color:'#c62828',fontSize:13,marginTop:8}}>{hata}</p>}
      <input ref={inputRef} type="file" accept="image/*" style={{display:'none'}} onChange={e=>{const f=e.target.files?.[0];if(f)yukle(f)}} />
    </div>
  )
}
