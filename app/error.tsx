'use client'

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
      <div className="card text-center max-w-sm w-full">
        <div className="text-5xl mb-4">⚠️</div>
        <h2 className="font-display text-xl text-stone-800 mb-2">Bir hata oluştu</h2>
        <p className="text-stone-500 text-sm mb-4">{error.message}</p>
        <button onClick={reset} className="btn-primary w-full">Tekrar Dene</button>
      </div>
    </div>
  )
}
