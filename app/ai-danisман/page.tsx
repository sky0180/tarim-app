'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Sparkles, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

type Mesaj = { role: 'user' | 'assistant'; content: string }

const HIZLI_SORULAR = [
  'Domateslerim neden sararıyor?',
  'Bu ay hangi gübreyi kullanmalıyım?',
  'Sulama sıklığını nasıl ayarlamalıyım?',
  'Haşere kontrolü için doğal yöntemler neler?',
]

export default function AiDanismanPage() {
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([])
  const [input, setInput] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const altRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    altRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mesajlar])

  const gonder = async (metin?: string) => {
    const soru = metin ?? input.trim()
    if (!soru || yukleniyor) return

    const yeniMesajlar: Mesaj[] = [...mesajlar, { role: 'user', content: soru }]
    setMesajlar(yeniMesajlar)
    setInput('')
    setYukleniyor(true)

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mesaj: soru, gecmis: mesajlar }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setMesajlar([...yeniMesajlar, { role: 'assistant', content: json.cevap }])
    } catch {
      toast.error('Yanıt alınamadı, tekrar deneyin.')
    } finally {
      setYukleniyor(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4">
        <h2 className="text-3xl font-display text-zeytun-900">AI Danışman</h2>
        <p className="text-stone-500 text-sm mt-1">Tarım sorularınızı sorun, kişiselleştirilmiş tavsiye alın.</p>
      </div>

      {/* Sohbet alanı */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {mesajlar.length === 0 && (
          <div className="text-center py-12">
            <Sparkles size={40} className="text-zeytun-300 mx-auto mb-4" />
            <h3 className="font-display text-xl text-stone-600">Nasıl yardımcı olabilirim?</h3>
            <p className="text-stone-400 text-sm mt-2 mb-6">Bahçenizle ilgili her şeyi sorabilirsiniz.</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {HIZLI_SORULAR.map(s => (
                <button
                  key={s}
                  onClick={() => gonder(s)}
                  className="text-sm bg-zeytun-50 border border-zeytun-200 text-zeytun-700 px-3 py-1.5 rounded-xl hover:bg-zeytun-100 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {mesajlar.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-zeytun-600 flex items-center justify-center mr-2 mt-1 flex-shrink-0">
                <Sparkles size={13} className="text-white" />
              </div>
            )}
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-zeytun-600 text-white rounded-br-sm'
                  : 'bg-white border border-stone-200 text-stone-800 rounded-bl-sm shadow-sm'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}

        {yukleniyor && (
          <div className="flex justify-start">
            <div className="w-7 h-7 rounded-full bg-zeytun-600 flex items-center justify-center mr-2 flex-shrink-0">
              <Sparkles size={13} className="text-white" />
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl rounded-bl-sm px-4 py-3">
              <Loader2 size={16} className="animate-spin text-zeytun-500" />
            </div>
          </div>
        )}
        <div ref={altRef} />
      </div>

      {/* Input */}
      <div className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && gonder()}
          placeholder="Sorunuzu yazın…"
          className="input flex-1"
          disabled={yukleniyor}
        />
        <button
          onClick={() => gonder()}
          disabled={!input.trim() || yukleniyor}
          className="btn-primary px-4"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}
