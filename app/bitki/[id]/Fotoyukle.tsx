'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { Upload, X, Loader2, Camera } from 'lucide-react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface Props {
  bitkiId: string
  mevcutUrl: string | null
}

export default function Fotoyukle({ bitkiId, mevcutUrl }: Props) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [onizleme, setOnizleme] = useState<string | null>(mevcutUrl)
  const [yukleniyor, setYukleniyor] = useState(false)
  const [surukle, setSurukle] = useState(false)

  const yukle = async (file: File) => {
    if (!file.type.startsWith('image/')) { toast.error('Sadece görsel dosyalar kabul edilir'); return }
    if (file.size > 5 * 1024 * 1024) { toast.error('Maksimum 5MB'); return }

    setYukleniyor(true)
    const localUrl = URL.createObjectURL(file)
    setOnizleme(localUrl)

    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('bitki_id', bitkiId)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setOnizleme(json.url)
      toast.success('Fotoğraf yüklendi!')
      router.refresh()
    } catch (err: any) {
      toast.error(err.message ?? 'Yükleme hatası')
      setOnizleme(mevcutUrl)
    } finally {
      setYukleniyor(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setSurukle(false)
    const file = e.dataTransfer.files[0]
    if (file) yukle(file)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) yukle(file)
  }

  return (
    <div className="card overflow-hidden p-0">
      {onizleme ? (
        <div className="relative">
          <div className="relative h-56 w-full bg-stone-100">
            <Image src={onizleme} alt="Bitki fotoğrafı" fill className="object-cover" />
            {yukleniyor && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <Loader2 size={32} className="text-white animate-spin" />
              </div>
            )}
          </div>
          <div className="p-3 flex items-center justify-between bg-white">
            <span className="text-xs text-stone-400">Bitki fotoğrafı</span>
            <button
              onClick={() => inputRef.current?.click()}
              className="text-xs text-zeytun-600 hover:underline flex items-center gap-1"
            >
              <Camera size={12} /> Değiştir
            </button>
          </div>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setSurukle(true) }}
          onDragLeave={() => setSurukle(false)}
          onClick={() => inputRef.current?.click()}
          className={`h-40 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all border-2 border-dashed rounded-2xl m-2 ${
            surukle ? 'border-zeytun-500 bg-zeytun-50' : 'border-stone-200 hover:border-zeytun-300 hover:bg-stone-50'
          }`}
        >
          {yukleniyor
            ? <Loader2 size={24} className="text-zeytun-500 animate-spin" />
            : <>
                <Upload size={24} className="text-stone-400" />
                <p className="text-sm text-stone-500">Fotoğraf yükle</p>
                <p className="text-xs text-stone-400">Sürükle bırak veya tıkla · JPG, PNG, WebP · Max 5MB</p>
              </>
          }
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleChange} />
    </div>
  )
}
