'use client'

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'

type AylikVeri = {
  ay: string
  gelir: number
  harcama: number
}

function formatTL(val: number) {
  return `₺${val.toLocaleString('tr-TR')}`
}

export default function FinansGrafik({ veri }: { veri: AylikVeri[] }) {
  if (!veri.length) return null
  return (
    <div className="card">
      <h3 className="font-display text-lg text-zeytun-900 mb-4">Aylık Gelir / Gider</h3>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={veri} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gelirGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#547136" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#547136" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="harcamaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#dc6f20" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#dc6f20" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
          <XAxis dataKey="ay" tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={v => `₺${v}`} tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
          <Tooltip formatter={(val: number) => formatTL(val)} labelStyle={{ fontWeight: 600 }} />
          <Legend iconType="circle" iconSize={8} />
          <Area type="monotone" dataKey="gelir"   name="Gelir"    stroke="#547136" fill="url(#gelirGrad)"   strokeWidth={2} />
          <Area type="monotone" dataKey="harcama" name="Harcama"  stroke="#dc6f20" fill="url(#harcamaGrad)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
