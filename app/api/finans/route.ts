import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const ay = searchParams.get('ay') // format: YYYY-MM
  const yil = searchParams.get('yil')

  let harcamaQuery = supabase.from('harcamalar').select('*').eq('user_id', user.id)
  let gelirQuery   = supabase.from('gelirler').select('*').eq('user_id', user.id)

  if (ay) {
    const baslangic = `${ay}-01`
    const bitis = new Date(ay + '-01')
    bitis.setMonth(bitis.getMonth() + 1)
    const bitisStr = bitis.toISOString().split('T')[0]
    harcamaQuery = harcamaQuery.gte('tarih', baslangic).lt('tarih', bitisStr)
    gelirQuery   = gelirQuery.gte('tarih', baslangic).lt('tarih', bitisStr)
  }

  if (yil) {
    harcamaQuery = harcamaQuery.gte('tarih', `${yil}-01-01`).lte('tarih', `${yil}-12-31`)
    gelirQuery   = gelirQuery.gte('tarih', `${yil}-01-01`).lte('tarih', `${yil}-12-31`)
  }

  const [harcamalar, gelirler] = await Promise.all([
    harcamaQuery.order('tarih', { ascending: false }),
    gelirQuery.order('tarih', { ascending: false }),
  ])

  const toplamHarcama = harcamalar.data?.reduce((s, h) => s + h.miktar, 0) ?? 0
  const toplamGelir   = gelirler.data?.reduce((s, g) => s + g.gelir, 0) ?? 0

  return NextResponse.json({
    harcamalar: harcamalar.data ?? [],
    gelirler: gelirler.data ?? [],
    ozet: {
      toplamHarcama,
      toplamGelir,
      karZarar: toplamGelir - toplamHarcama,
    },
  })
}

export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const body = await request.json()
  const { tip, ...fields } = body // tip: 'harcama' | 'gelir'

  const tablo = tip === 'gelir' ? 'gelirler' : 'harcamalar'
  const { data, error } = await supabase
    .from(tablo as any)
    .insert({ ...fields, user_id: user.id })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
