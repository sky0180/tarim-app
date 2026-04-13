import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat') || process.env.NEXT_PUBLIC_WEATHER_LAT || '37.0'
  const lon = searchParams.get('lon') || process.env.NEXT_PUBLIC_WEATHER_LON || '35.3'

  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code` +
      `&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,et0_fao_evapotranspiration` +
      `&timezone=Europe/Istanbul&forecast_days=7`
    )
    const d = await res.json()
    const c = d.current
    const daily = d.daily

    // Sulama önerisi hesapla
    let sulama = false
    let neden = ''
    let miktar = ''

    const yagis = c.precipitation || 0
    const nem = c.relative_humidity_2m || 50
    const sicaklik = c.temperature_2m || 20
    const et0 = daily?.et0_fao_evapotranspiration?.[0] || 3

    if (yagis > 5) {
      sulama = false
      neden = 'Bugun yagis var, sulama gerekmiyor.'
      miktar = '0 litre/m²'
    } else if (nem > 80) {
      sulama = false
      neden = 'Hava nemi yuksek, sulama gerekmiyor.'
      miktar = '0 litre/m²'
    } else if (sicaklik > 35) {
      sulama = true
      neden = 'Cok sicak! Sabah erken veya aksam sulayin.'
      miktar = Math.round(et0 * 1.3) + ' litre/m²'
    } else if (et0 > 4) {
      sulama = true
      neden = 'Buharlasman yuksek, sulama onerilir.'
      miktar = Math.round(et0) + ' litre/m²'
    } else {
      sulama = true
      neden = 'Normal sulama yapilabilir.'
      miktar = Math.round(et0 * 0.8) + ' litre/m²'
    }

    // 7 gunluk tahmin
    const tahmin = (daily?.precipitation_sum || []).map((yag: number, i: number) => ({
      tarih: daily.time[i],
      yagis: yag,
      maxSicak: daily.temperature_2m_max[i],
      minSicak: daily.temperature_2m_min[i],
      et0: daily.et0_fao_evapotranspiration[i],
      sulamali: yag < 5,
    }))

    return NextResponse.json({
      anlik: { sicaklik: c.temperature_2m, nem, yagis, ruzgar: c.wind_speed_10m, kod: c.weather_code },
      sulama: { gerekli: sulama, neden, miktar },
      tahmin,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
