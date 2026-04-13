'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

function QRBox({ deger }: { deger: string }) {
  // Basit QR görsel temsili - gerçek uygulamada qrcode.react kullanılır
  return (
    <div style={{background:'white',border:'2px solid #2f3d22',borderRadius:12,padding:16,display:'inline-flex',flexDirection:'column',alignItems:'center',gap:8}}>
      <div style={{width:120,height:120,background:'repeating-linear-gradient(0deg,#2f3d22 0px,#2f3d22 4px,white 4px,white 8px), repeating-linear-gradient(90deg,#2f3d22 0px,#2f3d22 4px,white 4px,white 8px)',borderRadius:4,display:'flex',alignItems:'center',justifyContent:'center'}}>
        <div style={{background:'white',padding:'8px',borderRadius:4,fontSize:10,fontFamily:'monospace',textAlign:'center',maxWidth:90,wordBreak:'break-all',color:'#2f3d22',fontWeight:'bold'}}>
          {deger.slice(-8)}
        </div>
      </div>
      <p style={{fontSize:11,color:'#666',margin:0,fontFamily:'monospace',wordBreak:'break-all',maxWidth:140,textAlign:'center'}}>{deger}</p>
    </div>
  )
}

export default function QRPage() {
  const [bahceler, setBahceler] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [manuelKod, setManuelKod] = useState('')

  useEffect(() => {
    createClient().auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: d } = await createClient().from('bahceler').select('id,ad,qr_kod').eq('user_id', data.user.id)
      setBahceler(d||[])
      setLoading(false)
    })
  }, [])

  const araKod = () => {
    const bahce = bahceler.find(b => b.qr_kod === manuelKod)
    if (bahce) window.location.href = '/bahce/'+bahce.id
    else alert('Bu QR koda ait bahce bulunamadi: '+manuelKod)
  }

  if (loading) return <div style={{padding:40,color:'#666'}}>Yukleniyor...</div>

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:24}}>QR Kodlar</h2>

      <div style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,marginBottom:20}}>
        <h3 style={{margin:'0 0 14px',fontSize:16,fontWeight:600}}>🔍 QR Kod Ara</h3>
        <div style={{display:'flex',gap:10}}>
          <input value={manuelKod} onChange={e=>setManuelKod(e.target.value)} placeholder="QR kodu girin..."
            onKeyDown={e=>e.key==='Enter'&&araKod()}
            style={{flex:1,border:'1px solid #ddd',borderRadius:10,padding:'10px 14px',fontSize:14,outline:'none'}} />
          <button onClick={araKod} style={{background:'#547136',color:'white',border:'none',borderRadius:10,padding:'10px 20px',cursor:'pointer',fontSize:14,fontWeight:500}}>Ara</button>
        </div>
        <div style={{background:'#f8f5e9',border:'1px solid #e8d5a3',borderRadius:10,padding:14,marginTop:12}}>
          <p style={{fontSize:13,color:'#795548',margin:0}}>💡 <strong>Nasil kullanilir?</strong> QR kodu yazdirip bahce girisine asin. Telefonla okutunca otomatik o bahcenin sayfasina yonlendirir.</p>
        </div>
      </div>

      <div style={{marginBottom:16}}>
        <h3 style={{fontSize:16,fontWeight:600,color:'#333',marginBottom:16}}>Bahce QR Kodlari ({bahceler.length})</h3>
        {bahceler.length === 0 ? (
          <div style={{textAlign:'center',padding:40,background:'white',borderRadius:16,border:'1px solid #eee'}}>
            <p style={{color:'#888'}}>Henuz bahce yok.</p>
          </div>
        ) : (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:16}}>
            {bahceler.map(b => (
              <div key={b.id} style={{background:'white',borderRadius:16,border:'1px solid #eee',padding:20,textAlign:'center'}}>
                <h4 style={{margin:'0 0 16px',fontSize:15,fontWeight:600,color:'#2f3d22'}}>{b.ad}</h4>
                {b.qr_kod ? (
                  <>
                    <QRBox deger={b.qr_kod} />
                    <div style={{display:'flex',gap:8,marginTop:14,justifyContent:'center'}}>
                      <Link href={'/bahce/'+b.id} style={{background:'#e8f5e9',color:'#2e7d32',padding:'8px 14px',borderRadius:8,textDecoration:'none',fontSize:13,fontWeight:500}}>Bahceye Git</Link>
                      <button onClick={()=>{navigator.clipboard.writeText(b.qr_kod);alert('Kopyalandi!')}} style={{background:'#f0f0f0',color:'#555',border:'none',padding:'8px 14px',borderRadius:8,cursor:'pointer',fontSize:13}}>Kopyala</button>
                    </div>
                  </>
                ) : (
                  <p style={{color:'#aaa',fontSize:13}}>QR kod yok</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
