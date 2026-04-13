'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Bildirim = {
  id: string
  tip: 'uyari' | 'bilgi' | 'basari'
  mesaj: string
  tarih: string
  okundu: boolean
}

function bekleyenBildirimler(operasyonlar: any[], bitkiler: any[]): Bildirim[] {
  const bugun = new Date()
  const bildirimler: Bildirim[] = []

  // Gecikmiş operasyonlar
  operasyonlar.filter(o => !o.tamamlandi).forEach(op => {
    const opTarih = new Date(op.tarih)
    const fark = Math.floor((bugun.getTime() - opTarih.getTime()) / (1000*60*60*24))
    if (fark > 0) {
      bildirimler.push({
        id: 'op_' + op.id,
        tip: 'uyari',
        mesaj: `"${op.bahceler?.ad || 'Bahce'}" icin ${op.tip} operasyonu ${fark} gun gecikti!`,
        tarih: op.tarih,
        okundu: false,
      })
    } else if (fark === 0) {
      bildirimler.push({
        id: 'op_' + op.id,
        tip: 'bilgi',
        mesaj: `Bugun: "${op.bahceler?.ad || 'Bahce'}" icin ${op.tip} yapilmali`,
        tarih: op.tarih,
        okundu: false,
      })
    }
  })

  // Hasta bitkiler
  bitkiler.filter(b => b.durum === 'hasta').forEach(b => {
    bildirimler.push({
      id: 'bitki_' + b.id,
      tip: 'uyari',
      mesaj: `"${b.ad}" hasta durumunda! Kontrol edin.`,
      tarih: new Date().toISOString().split('T')[0],
      okundu: false,
    })
  })

  // Hasat zamanı yaklaşanlar
  bitkiler.filter(b => b.hasat_tarihi && b.durum !== 'hasad_edildi').forEach(b => {
    const hasat = new Date(b.hasat_tarihi)
    const fark = Math.floor((hasat.getTime() - bugun.getTime()) / (1000*60*60*24))
    if (fark >= 0 && fark <= 7) {
      bildirimler.push({
        id: 'hasat_' + b.id,
        tip: fark <= 2 ? 'uyari' : 'bilgi',
        mesaj: `"${b.ad}" icin hasat zamani ${fark === 0 ? 'BUGUN' : fark + ' gun sonra'}!`,
        tarih: b.hasat_tarihi,
        okundu: false,
      })
    }
  })

  return bildirimler.sort((a, b) => a.tarih < b.tarih ? 1 : -1)
}

const TIP_STIL: any = {
  uyari:  { bg: '#ffebee', border: '#ffcdd2', renk: '#c62828', ikon: '⚠️' },
  bilgi:  { bg: '#e3f2fd', border: '#bbdefb', renk: '#1565c0', ikon: '📋' },
  basari: { bg: '#e8f5e9', border: '#c8e6c9', renk: '#2e7d32', ikon: '✅' },
}

export default function BildirimPage() {
  const [bildirimler, setBildirimler] = useState<Bildirim[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const uid = data.user.id
      const [ops, bitkiler] = await Promise.all([
        supabase.from('operasyonlar').select('*,bahceler(ad)').eq('user_id', uid).eq('tamamlandi', false),
        supabase.from('bitkiler').select('*').eq('user_id', uid),
      ])
      setBildirimler(bekleyenBildirimler(ops.data || [], bitkiler.data || []))
      setLoading(false)
    })
  }, [])

  if (loading) return <div style={{ padding: 40, color: '#666' }}>Yukleniyor...</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 'bold', color: '#2f3d22', margin: 0 }}>🔔 Bildirimler</h2>
          <p style={{ color: '#888', fontSize: 14, margin: '4px 0 0' }}>{bildirimler.length} aktif bildirim</p>
        </div>
      </div>

      {bildirimler.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, background: 'white', borderRadius: 20, border: '1px solid #eee' }}>
          <p style={{ fontSize: 48, margin: '0 0 12px' }}>✅</p>
          <h3 style={{ color: '#2e7d32', margin: '0 0 8px' }}>Harika! Her sey yolunda</h3>
          <p style={{ color: '#888', fontSize: 14 }}>Hic bekleyen bildirim yok.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {bildirimler.map(b => {
            const s = TIP_STIL[b.tip]
            return (
              <div key={b.id} style={{ background: s.bg, border: '1px solid ' + s.border, borderRadius: 14, padding: '16px 20px', display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <span style={{ fontSize: 24, flexShrink: 0 }}>{s.ikon}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600, color: s.renk, fontSize: 14 }}>{b.mesaj}</p>
                  <p style={{ margin: '4px 0 0', fontSize: 12, color: '#888' }}>{b.tarih}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Hatırlatıcı ayarları */}
      <div style={{ background: 'white', borderRadius: 16, border: '1px solid #eee', padding: 20, marginTop: 24 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 600 }}>💡 Otomatik Hatirlaticilar</h3>
        <p style={{ color: '#888', fontSize: 14, margin: '0 0 12px' }}>Asagidaki durumlar otomatik olarak bildirime donusur:</p>
        {[
          '⚠️ Gecikmiş operasyonlar (planlanan tarih gecince)',
          '🔴 Hasta bitki uyarilari',
          '🌾 Hasat zamani yaklasan bitkiler (7 gun oncesinden)',
          '📋 Bugun yapilmasi gereken operasyonlar',
        ].map(item => (
          <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid #f5f5f5', fontSize: 14, color: '#555' }}>
            {item}
          </div>
        ))}
      </div>
    </div>
  )
}
