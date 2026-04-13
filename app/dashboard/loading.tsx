export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-stone-200 rounded-xl w-48" />
      <div className="h-24 bg-stone-200 rounded-2xl" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-stone-200 rounded-2xl" />)}
      </div>
      <div className="h-48 bg-stone-200 rounded-2xl" />
    </div>
  )
}
