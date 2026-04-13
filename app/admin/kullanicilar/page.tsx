import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/utils/admin'
import KullaniciAksiyon from './KullaniciAksiyon'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Admin — Kullanıcılar' }

export default async function KullanicilarPage() {
  await requireAdmin()
  const supabase = createClient()

  const { data: kullanicilar } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display text-stone-800">Kullanıcılar</h2>
        <span className="text-sm text-stone-400">{kullanicilar?.length ?? 0} kullanıcı</span>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              {['E-posta', 'Ad Soyad', 'Şehir', 'Plan', 'Kayıt', 'İşlem'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {kullanicilar?.map(k => (
              <tr key={k.id} className="hover:bg-stone-50">
                <td className="px-4 py-3 text-stone-700 font-medium">{k.email}</td>
                <td className="px-4 py-3 text-stone-500">{k.ad_soyad ?? '—'}</td>
                <td className="px-4 py-3 text-stone-400">{k.sehir ?? '—'}</td>
                <td className="px-4 py-3">
                  {k.is_pro
                    ? <span className="bg-zeytun-100 text-zeytun-700 text-xs px-2 py-0.5 rounded-full font-medium">⭐ Pro</span>
                    : <span className="bg-stone-100 text-stone-500 text-xs px-2 py-0.5 rounded-full">Ücretsiz</span>}
                </td>
                <td className="px-4 py-3 text-stone-400 text-xs">
                  {new Date(k.created_at).toLocaleDateString('tr-TR')}
                </td>
                <td className="px-4 py-3">
                  <KullaniciAksiyon userId={k.id} isPro={k.is_pro} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
