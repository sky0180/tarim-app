'use client'

import { useState } from 'react'
import { Plus, X, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

const H_KATEGORILER = ['tohum','gübre','ilaç','ekipman','işçilik','diger']

export default function FinansEkleModal() {
  const router = useRouter()
  const [acik, setAcik] = useState(false)
  const [tip, setTip] = useState<'harcama' | 'gelir'>('harcama')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    kategori: 'tohum',
    miktar: '', gelir: '', urun: '', miktar_kg: '',
    tarih: new Date().toISOString().split('T')[0],
    aciklama: '',
  })

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const body = tip === 'harcama'
        ? { tip, kategori: form.kategori, miktar: parseFloat(form.miktar), tarih: form.tarih, aciklama: form.aciklama }
        : { tip, urun: form.urun, gelir: parseFloat(form.gelir), miktar_kg: form.miktar_kg ? parseFloat(form.miktar_kg) : undefined, tarih: form.tarih, aciklama: form.aciklama }

      const res = await fetch('/api/finans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error()
      toast.success(tip === 'harcama' ? 'Harcama eklendi!' : 'Gelir eklendi!')
      setAcik(false)
      setForm({ kategori:'tohum', miktar:'', gelir:'', urun:'', miktar_kg:'', tarih: new Date().toISOString().split('T')[0], aciklama:'' })
      router.refresh()
    } catch {
      toast.error('Hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button onClick={() => setAcik(true)} className="btn-primary flex items-center gap-2">
        <Plus size={16} /> Kayıt Ekle
      </button>

      {acik && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setAcik(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-zeytun-900">Yeni Kayıt</h3>
              <button onClick={() => setAcik(false)} className="text-stone-400 hover:text-stone-600">
                <X size={20} />
              </button>
            </div>

            {/* Tip seçimi */}
            <div className="grid grid-cols-2 gap-2">
              {(['harcama', 'gelir'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTip(t)}
                  className={`py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                    tip === t
                      ? t === 'harcama' ? 'bg-red-100 text-red-700' : 'bg-zeytun-100 text-zeytun-700'
                      : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                  }`}
                >
                  {t === 'harcama' ? '💸 Harcama' : '💰 Gelir'}
                </button>
              ))}
            </div>

            {tip === 'harcama' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Kategori</label>
                    <select className="input" value={form.kategori} onChange={set('kategori')}>
                      {H_KATEGORILER.map(k => <option key={k} value={k} className="capitalize">{k}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Miktar (₺)</label>
                    <input type="number" className="input" placeholder="0.00" value={form.miktar} onChange={set('miktar')} />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Ürün *</label>
                    <input className="input" placeholder="Domates" value={form.urun} onChange={set('urun')} />
                  </div>
                  <div>
                    <label className="label">Miktar (kg)</label>
                    <input type="number" className="input" placeholder="100" value={form.miktar_kg} onChange={set('miktar_kg')} />
                  </div>
                </div>
                <div>
                  <label className="label">Gelir (₺) *</label>
                  <input type="number" className="input" placeholder="0.00" value={form.gelir} onChange={set('gelir')} />
                </div>
              </>
            )}

            <div>
              <label className="label">Tarih</label>
              <input type="date" className="input" value={form.tarih} onChange={set('tarih')} />
            </div>
            <div>
              <label className="label">Açıklama</label>
              <input className="input" placeholder="İsteğe bağlı not…" value={form.aciklama} onChange={set('aciklama')} />
            </div>

            <div className="flex gap-3 pt-1">
              <button onClick={() => setAcik(false)} className="btn-ghost flex-1">İptal</button>
              <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {loading ? <><Loader2 size={14} className="animate-spin" /> Kaydediliyor</> : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
