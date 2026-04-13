import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Tailwind class birleştirici
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Türkçe tarih formatlayıcı
export function formatTarih(tarih: string | Date, format: 'kisa' | 'uzun' | 'ay' = 'kisa') {
  const d = typeof tarih === 'string' ? new Date(tarih) : tarih
  if (format === 'kisa') {
    return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })
  }
  if (format === 'uzun') {
    return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
  }
  return d.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })
}

// Para formatlayıcı
export function formatPara(miktar: number, currency = 'TRY') {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(miktar)
}

// Yüzde hesap
export function yuzde(kismi: number, toplam: number) {
  if (!toplam) return 0
  return Math.round((kismi / toplam) * 100)
}
