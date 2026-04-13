import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const formData = await request.formData()
  const file = formData.get('file') as File | null
  const bitki_id = formData.get('bitki_id') as string | null

  if (!file) return NextResponse.json({ error: 'Dosya gerekli' }, { status: 400 })

  // Dosya doğrulama
  const izinliTipler = ['image/jpeg', 'image/png', 'image/webp']
  if (!izinliTipler.includes(file.type)) {
    return NextResponse.json({ error: 'Sadece JPG, PNG, WebP kabul edilir' }, { status: 400 })
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: 'Maksimum dosya boyutu 5MB' }, { status: 400 })
  }

  const ext = file.name.split('.').pop()
  const path = `${user.id}/${bitki_id ?? 'genel'}_${Date.now()}.${ext}`

  const { data, error } = await supabase.storage
    .from('bitki-fotolar')
    .upload(path, file, { contentType: file.type, upsert: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const { data: { publicUrl } } = supabase.storage
    .from('bitki-fotolar')
    .getPublicUrl(data.path)

  // Bitkiye fotoğraf url kaydet
  if (bitki_id) {
    await supabase.from('bitkiler').update({ foto_url: publicUrl }).eq('id', bitki_id).eq('user_id', user.id)
  }

  return NextResponse.json({ url: publicUrl }, { status: 201 })
}
