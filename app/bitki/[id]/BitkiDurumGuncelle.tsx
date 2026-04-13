'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const DURUMLAR = [
  { val: 'saglikli',         label: '🟢 Sağlıklı' },
  { val: 'hasta',            label: '🔴 Hasta' },
  { val: 'hasat_bekleniyor', label: '🟡 Hasat Bekliyor' },
  { val: 'hasad_edildi',     label: '⚪ Hasat Edildi' },
]

export default function BitkiDurumGuncelle({
  bitkiId,
  mevcutDurum,
}: {
  bitkiId: string
  mevcutDurum: string
}) {
  const router = useRouter()
  const [secili, setSecili] = useState(mevcutDurum)
  const [loading, setLoading] = useState(false)

  const handleGuncelle = async () => {
    if (secili === mevcutDurum) return
    setLoading(true)
    try {
      const res = await fetch(`/api/bitki?id=${bitkiId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ durum: secili }),
      })
      if (!res.ok) throw new Error()
      toast.success('Durum güncellendi!')
      router.refresh()
    } catch {
      toast.error('Hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card space-y-3">
      <h3 className="font-display text-base text-zeytun-900">Durum Güncelle</h3>
      <div className="grid grid-cols-2 gap-2">
        {DURUMLAR.map(({ val, label }) => (
          <button
            key={val}
            onClick={() => setSecili(val)}
            className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-all text-left ${
              secili === val
                ? 'border-zeytun-500 bg-zeytun-50 text-zeytun-800'
                : 'border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <button
        onClick={handleGuncelle}
        disabled={loading || secili === mevcutDurum}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        {loading ? <><Loader2 size={14} className="animate-spin" /> Güncelleniyor</> : 'Durumu Kaydet'}
      </button>
    </div>
  )
}
