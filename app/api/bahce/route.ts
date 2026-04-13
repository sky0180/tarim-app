import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const BahceSchema = z.object({
  ad: z.string().min(1),
  konum: z.string().optional(),
  alan_m2: z.number().optional(),
  urun_tipi: z.string().optional(),
  notlar: z.string().optional(),
})

// GET /api/bahce — kullanıcının bahçelerini listele
export async function GET() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const { data, error } = await supabase
    .from('bahceler')
    .select('*, bitkiler(count), operasyonlar(count)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST /api/bahce — yeni bahçe ekle
export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const body = await request.json()
  const parsed = BahceSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const qr_kod = `bahce_${user.id}_${Date.now()}`

  const { data, error } = await supabase
    .from('bahceler')
    .insert({ ...parsed.data, user_id: user.id, qr_kod })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
