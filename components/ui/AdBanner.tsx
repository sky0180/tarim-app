'use client'
import { useEffect, useRef } from 'react'

interface Props {
  slot: string
  format?: 'auto' | 'rectangle' | 'banner'
  style?: React.CSSProperties
}

declare global {
  interface Window { adsbygoogle: any[] }
}

export default function AdBanner({ slot, format = 'auto', style }: Props) {
  const adRef = useRef<HTMLModElement>(null)
  const pushed = useRef(false)

  useEffect(() => {
    if (pushed.current) return
    try {
      if (typeof window !== 'undefined') {
        window.adsbygoogle = window.adsbygoogle || []
        window.adsbygoogle.push({})
        pushed.current = true
      }
    } catch {}
  }, [])

  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID

  if (!adsenseId) {
    // Demo reklam kutusu
    return (
      <div style={{
        background:'linear-gradient(135deg,#f8f9fa,#f0f0f0)',
        border:'1px dashed #ccc',
        borderRadius:12,
        padding:'14px 20px',
        textAlign:'center',
        color:'#aaa',
        fontSize:12,
        ...style,
      }}>
        <p style={{margin:'0 0 2px',fontWeight:600}}>Reklam Alani</p>
        <p style={{margin:0,fontSize:11}}>Google AdSense ID eklenince gercek reklam gorulur</p>
      </div>
    )
  }

  return (
    <div style={style}>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{display:'block'}}
        data-ad-client={adsenseId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  )
}
