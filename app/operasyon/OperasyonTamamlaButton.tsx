'use client'

import { useState } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function OperasyonTamamlaButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const tamamla = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/operasyon?id=${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tamamlandi: true }),
      })
      if (!res.ok) throw new Error()
      toast.success('Tamamlandı!')
      router.refresh()
    } catch {
      toast.error('Hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={tamamla}
      disabled={loading}
      title="Tamamlandı olarak işaretle"
      className="flex-shrink-0 text-stone-300 hover:text-zeytun-500 transition-colors disabled:opacity-50"
    >
      {loading
        ? <Loader2 size={18} className="animate-spin" />
        : <CheckCircle2 size={18} />}
    </button>
  )
}
