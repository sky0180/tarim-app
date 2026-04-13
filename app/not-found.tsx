import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
      <div className="text-center">
        <div className="text-7xl mb-4">🌵</div>
        <h1 className="font-display text-4xl text-zeytun-900 mb-2">404</h1>
        <p className="text-stone-500 mb-6">Aradığınız sayfa bulunamadı.</p>
        <Link href="/dashboard" className="btn-primary">
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  )
}
