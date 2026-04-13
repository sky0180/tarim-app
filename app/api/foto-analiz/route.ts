import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  // Pro kontrolu
  const { data: profil } = await supabase.from('profiles').select('is_pro').eq('id', user.id).single()

  const formData = await request.formData()
  const file = formData.get('foto') as File
  const soru = formData.get('soru') as string || 'Bu bitkide ne gibi sorunlar var? Hastalik, beslenme eksikligi veya zararlı var mi?'

  if (!file) return NextResponse.json({ error: 'Fotograf gerekli' }, { status: 400 })

  // Base64 donustur
  const buffer = await file.arrayBuffer()
  const base64 = Buffer.from(buffer).toString('base64')
  const mediaType = file.type || 'image/jpeg'

  if (profil?.is_pro) {
    // Claude Vision - Pro kullanicilar
    const key = process.env.ANTHROPIC_API_KEY
    if (!key || key === 'your-anthropic-key') {
      return NextResponse.json({ error: 'Claude API key eksik' }, { status: 500 })
    }

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: 'claude-opus-4-5',
        max_tokens: 1024,
        system: 'Sen uzman bir Turk tarim patoloji danismanisın. Bitki fotograflarini analiz ederek hastalik, beslenme eksikligi ve zararlilari tespit edersin. Turkce, pratik ve anlasilir cevaplar verirsin.',
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
            { type: 'text', text: soru }
          ]
        }]
      })
    })
    const json = await res.json()
    if (!res.ok) return NextResponse.json({ error: json.error?.message }, { status: 500 })
    return NextResponse.json({ analiz: json.content?.[0]?.text, model: 'claude-vision', isPro: true })

  } else {
    // Gemini Vision - Ucretsiz kullanicilar
    const key = process.env.GEMINI_API_KEY
    if (!key) return NextResponse.json({ error: 'Gemini API key eksik' }, { status: 500 })

    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + key,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { inline_data: { mime_type: mediaType, data: base64 } },
              { text: 'Sen Turk tarim danismanisın. ' + soru + ' Kisa ve pratik Turkce cevap ver.' }
            ]
          }]
        })
      }
    )
    const json = await res.json()
    if (!res.ok) return NextResponse.json({ error: json.error?.message }, { status: 500 })
    return NextResponse.json({ analiz: json.candidates?.[0]?.content?.parts?.[0]?.text, model: 'gemini-vision', isPro: false })
  }
}
