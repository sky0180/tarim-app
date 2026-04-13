'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function KullaniciAksiyon({ userId, isPro }: { userId: string; isPro: boolean }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const toggle = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/pro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, isPro: !isPro }),
    })
    if (res.ok) {
      toast.success(isPro ? 'Pro kaldırıldı' : 'Pro verildi')
      router.refresh()
    } else {
      toast.error('Hata')
    }
    setLoading(false)
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
        isPro
          ? 'bg-red-50 text-red-600 hover:bg-red-100'
          : 'bg-zeytun-50 text-zeytun-700 hover:bg-zeytun-100'
      }`}
    >
      {loading ? '...' : isPro ? 'Pro Al' : 'Pro Ver'}
    </button>
  )
}
