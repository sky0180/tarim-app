'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Profile } from '@/lib/types/database'

export default function ProfilForm({ profil }: { profil: Profile | null }) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    ad_soyad: profil?.ad_soyad ?? '',
    telefon:  profil?.telefon ?? '',
    sehir:    profil?.sehir ?? '',
  })

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = async () => {
    setLoading(true)
    const { error } = await supabase
      .from('profiles')
      .update(form)
      .eq('id', profil!.id)

    if (error) toast.error('Kayıt hatası')
    else toast.success('Profil güncellendi!')
    setLoading(false)
  }

  return (
    <div className="card space-y-4">
      <h3 className="font-display text-lg text-zeytun-900">Kişisel Bilgiler</h3>
      <div>
        <label className="label">Ad Soyad</label>
        <input className="input" placeholder="Ahmet Yılmaz" value={form.ad_soyad} onChange={set('ad_soyad')} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Telefon</label>
          <input className="input" placeholder="+90 555 000 00 00" value={form.telefon} onChange={set('telefon')} />
        </div>
        <div>
          <label className="label">Şehir</label>
          <input className="input" placeholder="Adana" value={form.sehir} onChange={set('sehir')} />
        </div>
      </div>
      <button onClick={handleSave} disabled={loading} className="btn-primary flex items-center gap-2">
        {loading ? <><Loader2 size={15} className="animate-spin" /> Kaydediliyor</> : 'Kaydet'}
      </button>
    </div>
  )
}
