import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const OpSchema = z.object({
  bahce_id: z.string().uuid(),
  tip: z.enum(['sulama', 'ilaclama', 'gübreleme', 'budama', 'hasat', 'diger']),
  tarih: z.string(),
  notlar: z.string().optional(),
  maliyet: z.number().optional(),
  tamamlandi: z.boolean().default(false),
})

export async function GET(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const bahce_id = searchParams.get('bahce_id')
  const sadece_bekleyen = searchParams.get('bekleyen') === '1'

  let query = supabase
    .from('operasyonlar')
    .select('*, bahceler(ad)')
    .eq('user_id', user.id)
    .order('tarih', { ascending: false })

  if (bahce_id) query = query.eq('bahce_id', bahce_id)
  if (sadece_bekleyen) query = query.eq('tamamlandi', false)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const body = await request.json()
  const parsed = OpSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { data, error } = await supabase
    .from('operasyonlar')
    .insert({ ...parsed.data, user_id: user.id })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}

// PATCH /api/operasyon?id=xxx → tamamlandı işaretle
export async function PATCH(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id gerekli' }, { status: 400 })

  const body = await request.json()

  const { data, error } = await supabase
    .from('operasyonlar')
    .update(body)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
