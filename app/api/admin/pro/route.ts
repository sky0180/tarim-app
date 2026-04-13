import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  // Admin kontrolü
  const { data: profil } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single()
  if (!profil?.is_admin) return NextResponse.json({ error: 'Yetkisiz' }, { status: 403 })

  const { userId, isPro } = await request.json()

  const admin = createAdminClient()
  const { error } = await admin.from('profiles').update({
    is_pro: isPro,
    pro_bitis: isPro ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() : null,
  }).eq('id', userId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
