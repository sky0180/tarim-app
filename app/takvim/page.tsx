'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const TIP_IKON: any = { sulama:'💧', ilaclama:'🧪', gübreleme:'🌱', budama:'✂️', hasat:'🌾', diger:'📋' }
const TIP_RENK: any = { sulama:'#1565c0', ilaclama:'#6a1b9a', gübreleme:'#2e7d32', budama:'#e65100', hasat:'#f9a825', diger:'#546e7a' }

const GUNLER = ['Pzt','Sal','Car','Per','Cum','Cmt','Paz']
const AYLAR_TR = ['Ocak','Subat','Mart','Nisan','Mayis','Haziran','Temmuz','Agustos','Eylul','Ekim','Kasim','Aralik']

export default function TakvimPage() {
  const [operasyonlar, setOperasyonlar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [seciliAy, setSeciliAy] = useState(new Date())
  const [seciliGun, setSeciliGun] = useState<string|null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const { data: ops } = await supabase.from('operasyonlar')
        .select('*,bahceler(ad)')
        .eq('user_id', data.user.id)
        .order('tarih')
      setOperasyonlar(ops || [])
      setLoading(false)
    })
  }, [])

  const yil = seciliAy.getFullYear()
  const ay = seciliAy.getMonth()
  const ilkGun = new Date(yil, ay, 1)
  const sonGun = new Date(yil, ay + 1, 0)
  const baslangicOffset = (ilkGun.getDay() + 6) % 7 // Pazartesi=0

  const gunler: (number|null)[] = []
  for (let i = 0; i < baslangicOffset; i++) gunler.push(null)
  for (let i = 1; i <= sonGun.getDate(); i++) gunler.push(i)
  while (gunler.length % 7 !== 0) gunler.push(null)

  const opMap: Record<string, any[]> = {}
  operasyonlar.forEach(op => {
    if (!opMap[op.tarih]) opMap[op.tarih] = []
    opMap[op.tarih].push(op)
  })

  const seciliOps = seciliGun ? (opMap[seciliGun] || []) : []

  const oncekiAy = () => setSeciliAy(new Date(yil, ay - 1, 1))
  const sonrakiAy = () => setSeciliAy(new Date(yil, ay + 1, 1))
  const bugun = new Date().toISOString().split('T')[0]

  if (loading) return <div style={{ padding: 40, color: '#666' }}>Yukleniyor...</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 28, fontWeight: 'bold', color: '#2f3d22', margin: 0 }}>📅 Takvim</h2>
        <Link href="/operasyon/yeni" style={{ background: '#547136', color: 'white', padding: '10px 20px', borderRadius: 10, textDecoration: 'none', fontWeight: 500 }}>+ Operasyon Ekle</Link>
      </div>

      <div style={{ background: 'white', borderRadius: 16, border: '1px solid #eee', padding: 20, marginBottom: 20 }}>
        {/* Ay navigasyonu */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <button onClick={oncekiAy} style={{ background: '#f0f0f0', border: 'none', borderRadius: 10, padding: '8px 16px', cursor: 'pointer', fontSize: 18 }}>‹</button>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#2f3d22' }}>{AYLAR_TR[ay]} {yil}</h3>
          <button onClick={sonrakiAy} style={{ background: '#f0f0f0', border: 'none', borderRadius: 10, padding: '8px 16px', cursor: 'pointer', fontSize: 18 }}>›</button>
        </div>

        {/* Gün başlıkları */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, marginBottom: 8 }}>
          {GUNLER.map(g => (
            <div key={g} style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: '#888', padding: '4px 0' }}>{g}</div>
          ))}
        </div>

        {/* Günler */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
          {gunler.map((gun, i) => {
            if (!gun) return <div key={i} />
            const tarihStr = yil + '-' + String(ay+1).padStart(2,'0') + '-' + String(gun).padStart(2,'0')
            const ops = opMap[tarihStr] || []
            const isToday = tarihStr === bugun
            const isSelected = tarihStr === seciliGun
            return (
              <div key={i} onClick={() => setSeciliGun(isSelected ? null : tarihStr)}
                style={{
                  minHeight: 52, borderRadius: 10, padding: '6px 4px', cursor: 'pointer', position: 'relative',
                  background: isSelected ? '#547136' : isToday ? '#e8f5e9' : ops.length > 0 ? '#f8f8f8' : 'transparent',
                  border: isSelected ? 'none' : isToday ? '2px solid #547136' : '1px solid transparent',
                  transition: 'all 0.15s',
                }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: isToday || isSelected ? 700 : 400, color: isSelected ? 'white' : isToday ? '#2e7d32' : '#333', textAlign: 'center' }}>{gun}</p>
                {ops.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center', marginTop: 3 }}>
                    {ops.slice(0, 3).map(op => (
                      <div key={op.id} title={op.tip + ' - ' + op.bahceler?.ad}
                        style={{ width: 8, height: 8, borderRadius: '50%', background: isSelected ? 'rgba(255,255,255,0.8)' : TIP_RENK[op.tip] || '#666' }} />
                    ))}
                    {ops.length > 3 && <span style={{ fontSize: 9, color: isSelected ? 'white' : '#888' }}>+{ops.length-3}</span>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Seçili günün operasyonları */}
      {seciliGun && (
        <div style={{ background: 'white', borderRadius: 16, border: '1px solid #eee', padding: 20 }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 600 }}>
            {new Date(seciliGun + 'T12:00:00').toLocaleDateString('tr-TR', { day:'numeric', month:'long', year:'numeric' })}
          </h3>
          {seciliOps.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 24 }}>
              <p style={{ color: '#888', marginBottom: 12 }}>Bu gun icin operasyon yok.</p>
              <Link href={'/operasyon/yeni'} style={{ background: '#547136', color: 'white', padding: '8px 20px', borderRadius: 10, textDecoration: 'none', fontSize: 14 }}>+ Ekle</Link>
            </div>
          ) : (
            seciliOps.map(op => (
              <div key={op.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', borderRadius: 10, background: '#fafafa', marginBottom: 8 }}>
                <span style={{ fontSize: 22 }}>{TIP_IKON[op.tip] || '📋'}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600, textTransform: 'capitalize', fontSize: 14 }}>{op.tip}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 13, color: '#888' }}>{op.bahceler?.ad}{op.maliyet ? ' · ₺' + op.maliyet : ''}</p>
                  {op.notlar && <p style={{ margin: '2px 0 0', fontSize: 12, color: '#aaa' }}>{op.notlar}</p>}
                </div>
                <span style={{ fontSize: 18 }}>{op.tamamlandi ? '✅' : '⏳'}</span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Lejant */}
      <div style={{ background: 'white', borderRadius: 12, border: '1px solid #eee', padding: 16, marginTop: 16 }}>
        <p style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 600, color: '#555' }}>Lejant</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {Object.entries(TIP_RENK).map(([tip, renk]: any) => (
            <div key={tip} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#666' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: renk }} />
              <span style={{ textTransform: 'capitalize' }}>{TIP_IKON[tip]} {tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
