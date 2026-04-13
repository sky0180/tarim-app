'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { grup:'ANA', items:[
    { href:'/dashboard',       i:'🏠', l:'Genel Bakis' },
  ]},
  { grup:'BAHCE', items:[
    { href:'/bahce',           i:'🌳', l:'Bahcelerim' },
    { href:'/bitki',           i:'🌱', l:'Bitkiler' },
    { href:'/operasyon',       i:'📋', l:'Operasyonlar' },
    { href:'/gorev',           i:'✅', l:'Gorev Yonetimi' },
    { href:'/takvim',          i:'📅', l:'Takvim' },
    { href:'/galeri',          i:'📷', l:'Foto Galerisi' },
    { href:'/qr',              i:'🔲', l:'QR Kodlar' },
    { href:'/buyume',          i:'📏', l:'Buyume Takibi' },
  ]},
  { grup:'TARIM', items:[
    { href:'/ekim-takvimi',    i:'🗓️', l:'Ekim Takvimi' },
    { href:'/sulama',          i:'💧', l:'Sulama Rehberi' },
    { href:'/sulama-program',  i:'📆', l:'Sulama Programi' },
    { href:'/hava',            i:'🌤️', l:'Hava Tahmini' },
    { href:'/teshis',          i:'🔬', l:'Hastalik Teshis' },
    { href:'/ilac',            i:'🧪', l:'Ilac ve Gubre' },
    { href:'/gubre',           i:'🌱', l:'Gubre Motoru' },
    { href:'/toprak',          i:'🌍', l:'Toprak Analizi' },
    { href:'/hasat-plan',      i:'🌾', l:'Hasat Planlamasi' },
    { href:'/verim',           i:'📦', l:'Verim Takibi' },
    { href:'/pazar',           i:'📈', l:'Pazar Fiyatlari' },
    { href:'/market',          i:'🛒', l:'Tarim Marketi' },
  ]},
  { grup:'FINANS', items:[
    { href:'/finans',          i:'💰', l:'Finanslar' },
    { href:'/rapor',           i:'📊', l:'Raporlar' },
    { href:'/yillik',          i:'📅', l:'Yillik Karsilastirma' },
    { href:'/tahmini-gelir',   i:'🔮', l:'Tahmini Gelir' },
    { href:'/skor',            i:'⭐', l:'Verimlilik Skoru' },
  ]},
  { grup:'TOPLULUK', items:[
    { href:'/forum',           i:'💬', l:'Forum' },
    { href:'/sohbet',          i:'📩', l:'Mesajlar' },
    { href:'/market',          i:'🛒', l:'Market' },
    { href:'/ekip',            i:'👥', l:'Ekip' },
  ]},
  { grup:'ARACLAR', items:[
    { href:'/ai-danisman',     i:'✨', l:'AI Danisман' },
    { href:'/bildirim',        i:'🔔', l:'Bildirimler' },
    { href:'/whatsapp',        i:'📱', l:'WhatsApp' },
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
      <Link href={href} onClick={() => setAcik(false)}
        style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,textDecoration:'none',fontSize:13,fontWeight:aktif?600:400,color:aktif?'white':'#9dbf85',background:aktif?'#547136':'transparent',transition:'all 0.15s'}}>
        <span style={{fontSize:16,flexShrink:0}}>{i}</span>
        <span>{l}</span>
      </Link>
    )
  }

  const SidebarContent = () => (
    <>
      <div style={{padding:'18px 14px 14px',borderBottom:'1px solid #3d5230',flexShrink:0}}>
        <p style={{color:'white',fontSize:17,fontWeight:'bold',margin:0}}>Akilli Bahce</p>
        <p style={{color:'#8aab6e',fontSize:11,margin:'2px 0 0'}}>Tarim Yonetim v2.0</p>
      </div>
      <nav style={{flex:1,padding:'8px 8px',overflowY:'auto'}}>
        {NAV.map(({grup,items}) => (
          <div key={grup} style={{marginBottom:6}}>
            <p style={{fontSize:9,fontWeight:700,color:'#6a8a5a',margin:'8px 12px 4px',letterSpacing:1}}>{grup}</p>
            {items.map(item => <NavLink key={item.href} {...item} />)}
          </div>
        ))}
      </nav>
      <div style={{padding:'8px 8px',borderTop:'1px solid #3d5230',flexShrink:0}}>
        <Link href="/pro" onClick={() => setAcik(false)}
          style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,background:'rgba(230,81,0,0.15)',color:'#ffab76',textDecoration:'none',fontSize:13,marginBottom:4}}>
          <span>⭐</span> Pro Uyelik
        </Link>
        <Link href="/profil" onClick={() => setAcik(false)}
          style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,color:'#9dbf85',textDecoration:'none',fontSize:13}}>
          <span>👤</span> Profilim
        </Link>
        <Link href="/admin" onClick={() => setAcik(false)}
          style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,color:'#9dbf85',textDecoration:'none',fontSize:13}}>
          <span>⚙️</span> Admin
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
        <span style={{color:'white',fontWeight:'bold',fontSize:16}}>Akilli Bahce</span>
        <button onClick={() => setAcik(true)} style={{background:'none',border:'none',color:'white',fontSize:24,cursor:'pointer',padding:0}}>☰</button>
      </div>
      {acik && (
        <div style={{position:'fixed',inset:0,zIndex:50,display:'flex'}}>
          <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.5)'}} onClick={() => setAcik(false)} />
          <aside style={{position:'relative',width:230,background:'#2f3d22',display:'flex',flexDirection:'column',height:'100%',boxShadow:'4px 0 20px rgba(0,0,0,0.3)'}}>
            <button onClick={() => setAcik(false)} style={{position:'absolute',top:12,right:12,background:'none',border:'none',color:'white',fontSize:20,cursor:'pointer'}}>x</button>
            <SidebarContent />
          </aside>
        </div>
      )}
      <style>{`
        @media(max-width:768px){.sb-d{display:none!important}}
        @media(min-width:769px){.sb-m{display:none!important}}
      `}</style>
    </>
  )
}
