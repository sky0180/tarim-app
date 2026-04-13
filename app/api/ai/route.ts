import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

async function geminiChat(mesaj: string, gecmis: any[]) {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw new Error('GEMINI_API_KEY eksik')

  const messages = [
    ...gecmis.slice(-6).map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    })),
    { role: 'user', parts: [{ text: mesaj }] }
  ]

  const res = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + key,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: 'Sen deneyimli bir Turk tarim danismanisın. Pratik, kisa ve anlasilir tavsiyeler ver. Sulama, gübreleme, hasat, haşere kontrolu konularinda uzmansin.' }] },
        contents: messages,
        generationConfig: { maxOutputTokens: 1024, temperature: 0.7 }
      })
    }
  )
  const json = await res.json()
  if (!res.ok) throw new Error(json.error?.message || 'Gemini hatasi')
  return json.candidates?.[0]?.content?.parts?.[0]?.text || 'Yanit alinamadi.'
}

async function claudeChat(mesaj: string, gecmis: any[]) {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key || key === 'your-anthropic-key') throw new Error('ANTHROPIC_API_KEY eksik')

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      system: 'Sen deneyimli bir Turk tarim danismanisın. Kapsamli, detayli ve kisisel tavsiyeler ver. Kullanici Pro uye oldugu icin daha derin analizler yapabilirsin.',
      messages: [...gecmis.slice(-10), { role: 'user', content: mesaj }]
    })
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error?.message || 'Claude hatasi')
  return json.content?.[0]?.text || 'Yanit alinamadi.'
}

export async function POST(request: Request) {
  const { mesaj, gecmis = [] } = await request.json()

  // Pro kontrolu
  let isPro = false
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: profil } = await supabase.from('profiles').select('is_pro').eq('id', user.id).single()
      isPro = profil?.is_pro || false
    }
  } catch {}

  try {
    if (isPro) {
      const cevap = await claudeChat(mesaj, gecmis)
      return NextResponse.json({ cevap, model: 'claude' })
    } else {
      const cevap = await geminiChat(mesaj, gecmis)
      return NextResponse.json({ cevap, model: 'gemini' })
    }
  } catch (err: any) {
    // Fallback: biri basarisizsa digerini dene
    try {
      const cevap = isPro ? await geminiChat(mesaj, gecmis) : await claudeChat(mesaj, gecmis)
      return NextResponse.json({ cevap, model: 'fallback' })
    } catch {
      return NextResponse.json({ cevap: 'AI servisi simdilik kullanilamıyor. Lutfen tekrar deneyin.' })
    }
  }
}
