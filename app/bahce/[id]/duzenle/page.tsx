'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader2, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

const URUN_TIPLERI = [
  'Domates','Biber','Patlıcan','Salatalık','Elma','Armut','Portakal',
  'Limon','Üzüm','Zeytin','Buğday','Mısır','Pamuk','Diğer'
]

export default function BahceDuzenlePage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const supabase = createClient()

  const [loading, setLoading] = useState(false)
  const [silme, setSilme] = useState(false)
  const [form, setForm] = useState({ ad: '', konum: '', alan_m2: '', urun_tipi: '', notlar: '' })

  useEffect(() => {
    supabase.from('bahceler').select('*').eq('id', id).single().then(({ data }) => {
      if (data) setForm({
        ad: data.ad ?? '',
        konum: data.konum ?? '',
        alan_m2: data.alan_m2 ? String(data.alan_m2) : '',
        urun_tipi: data.urun_tipi ?? '',
        notlar: data.notlar ?? '',
      })
    })
  }, [id])

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = async () => {
    setLoading(true)
    const { error } = await supabase.from('bahceler').update({
      ...form,
      alan_m2: form.alan_m2 ? parseFloat(form.alan_m2) : null,
    }).eq('id', id)

    if (error) toast.error('Kayıt hatası')
    else { toast.success('Bahçe güncellendi!'); router.push(`/bahce/${id}`) }
    setLoading(false)
  }

  const handleSil = async () => {
    if (!silme) { setSilme(true); return }
    const { error } = await supabase.from('bahceler').delete().eq('id', id)
    if (error) toast.error('Silme hatası')
    else { toast.success('Bahçe silindi'); router.push('/bahce') }
  }

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/bahce/${id}`} className="btn-ghost p-2"><ArrowLeft size={18} /></Link>
        <div>
          <h2 className="text-3xl font-display text-zeytun-900">Bahçeyi Düzenle</h2>
          <p className="text-stone-500 text-sm">Değişiklikleri kaydedin.</p>
        </div>
      </div>

      <div className="card space-y-4">
        <div>
          <label className="label">Bahçe Adı *</label>
          <input className="input" value={form.ad} onChange={set('ad')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Ürün Tipi</label>
            <select className="input" value={form.urun_tipi} onChange={set('urun_tipi')}>
              <option value="">Seçin</option>
              {URUN_TIPLERI.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Alan (m²)</label>
            <input type="number" className="input" value={form.alan_m2} onChange={set('alan_m2')} />
          </div>
        </div>
        <div>
          <label className="label">Konum</label>
          <input className="input" value={form.konum} onChange={set('konum')} />
        </div>
        <div>
          <label className="label">Notlar</label>
          <textarea className="input resize-none h-24" value={form.notlar} onChange={set('notlar')} />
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
          <Link href={`/bahce/${id}`} className="btn-ghost">İptal</Link>
          <button onClick={handleSave} disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <><Loader2 size={14} className="animate-spin" /> Kaydediliyor</> : 'Kaydet'}
          </button>
        </div>
      </div>
    </div>
  )
}
