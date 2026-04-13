'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader2, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import type { Bahce } from '@/lib/types/database'

export default function BitkiDuzenlePage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const supabase = createClient()

  const [loading, setLoading] = useState(false)
  const [silme, setSilme] = useState(false)
  const [bahceler, setBahceler] = useState<Bahce[]>([])
  const [form, setForm] = useState({
    bahce_id: '', ad: '', tur: '', ekim_tarihi: '', hasat_tarihi: '',
    durum: 'saglikli', notlar: '',
  })

  useEffect(() => {
    fetch('/api/bahce').then(r => r.json()).then(setBahceler)
    supabase.from('bitkiler').select('*').eq('id', id).single().then(({ data }) => {
      if (data) setForm({
        bahce_id: data.bahce_id ?? '',
        ad: data.ad ?? '',
        tur: data.tur ?? '',
        ekim_tarihi: data.ekim_tarihi ?? '',
        hasat_tarihi: data.hasat_tarihi ?? '',
        durum: data.durum ?? 'saglikli',
        notlar: data.notlar ?? '',
      })
    })
  }, [id])

  const set = (k: string) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = async () => {
    if (!form.ad.trim()) { toast.error('Bitki adı gerekli'); return }
    setLoading(true)
    const res = await fetch(`/api/bitki?id=${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) { toast.success('Güncellendi!'); router.push(`/bitki/${id}`) }
    else toast.error('Kayıt hatası')
    setLoading(false)
  }

  const handleSil = async () => {
    if (!silme) { setSilme(true); return }
    const res = await fetch(`/api/bitki?id=${id}`, { method: 'DELETE' })
    if (res.ok) { toast.success('Bitki silindi'); router.push('/bitki') }
    else toast.error('Silme hatası')
  }

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/bitki/${id}`} className="btn-ghost p-2"><ArrowLeft size={18} /></Link>
        <h2 className="text-3xl font-display text-zeytun-900">Bitki Düzenle</h2>
      </div>

      <div className="card space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Bitki Adı *</label>
            <input className="input" value={form.ad} onChange={set('ad')} />
          </div>
          <div>
            <label className="label">Tür / Çeşit</label>
            <input className="input" value={form.tur} onChange={set('tur')} />
          </div>
        </div>

        <div>
          <label className="label">Bahçe</label>
          <select className="input" value={form.bahce_id} onChange={set('bahce_id')}>
            {bahceler.map(b => <option key={b.id} value={b.id}>{b.ad}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Ekim Tarihi</label>
            <input type="date" className="input" value={form.ekim_tarihi} onChange={set('ekim_tarihi')} />
          </div>
          <div>
            <label className="label">Hasat Tarihi</label>
            <input type="date" className="input" value={form.hasat_tarihi} onChange={set('hasat_tarihi')} />
          </div>
        </div>

        <div>
          <label className="label">Durum</label>
          <select className="input" value={form.durum} onChange={set('durum')}>
            <option value="saglikli">🟢 Sağlıklı</option>
            <option value="hasta">🔴 Hasta</option>
            <option value="hasat_bekleniyor">🟡 Hasat Bekliyor</option>
            <option value="hasad_edildi">⚪ Hasat Edildi</option>
          </select>
        </div>

        <div>
          <label className="label">Notlar</label>
          <textarea className="input resize-none h-20" value={form.notlar} onChange={set('notlar')} />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={handleSil}
            className={`flex items-center gap-1.5 text-sm px-3 py-2 rounded-xl transition-all ${
              silme ? 'bg-red-600 text-white' : 'text-red-500 hover:bg-red-50'
            }`}
          >
            <Trash2 size={14} /> {silme ? 'Emin misiniz?' : 'Sil'}
          </button>
          <div className="flex-1" />
          <Link href={`/bitki/${id}`} className="btn-ghost">İptal</Link>
          <button onClick={handleSave} disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <><Loader2 size={14} className="animate-spin" /> Kaydediliyor</> : 'Kaydet'}
          </button>
        </div>
      </div>
    </div>
  )
}
