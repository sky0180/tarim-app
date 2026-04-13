import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import crypto from 'crypto'

// iyzico API sabitleri
const IYZICO_BASE = process.env.IYZICO_BASE_URL ?? 'https://sandbox-api.iyzipay.com'
const API_KEY     = process.env.IYZICO_API_KEY ?? ''
const SECRET_KEY  = process.env.IYZICO_SECRET_KEY ?? ''

// iyzico imza oluştur
function iyzicoImza(params: Record<string, string>, randomStr: string): string {
  const str = SECRET_KEY + randomStr + Object.values(params).join('')
  return crypto.createHmac('sha256', SECRET_KEY).update(str).digest('base64')
}

// iyzico Authorization header
function authHeader(params: Record<string, string>) {
  const randomStr = Math.random().toString(36).substring(2)
  const imza = iyzicoImza(params, randomStr)
  const credential = Buffer.from(`${API_KEY}:${imza}`).toString('base64')
  return `IYZWSv2 randomKey=${randomStr}, signature=${imza}, apiKey=${API_KEY}, authorizationString=${credential}`
}

// POST /api/odeme — ödeme formu başlat
export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const { plan, kart } = await request.json()
  // plan: 'aylik' | 'yillik'
  const fiyat = plan === 'yillik' ? '1490.00' : '149.00'

  const { data: profil } = await supabase
    .from('profiles')
    .select('ad_soyad, email')
    .eq('id', user.id)
    .single()

  const [ad, soyad] = (profil?.ad_soyad ?? 'Kullanici Adsiz').split(' ')

  const odemeIstek = {
    locale: 'tr',
    conversationId: `pro_${user.id}_${Date.now()}`,
    price: fiyat,
    paidPrice: fiyat,
    currency: 'TRY',
    installment: '1',
    basketId: `basket_${user.id}`,
    paymentChannel: 'WEB',
    paymentGroup: 'SUBSCRIPTION',
    paymentCard: {
      cardHolderName: kart.kartsahibi,
      cardNumber: kart.numara,
      expireMonth: kart.ayBitis,
      expireYear: kart.yilBitis,
      cvc: kart.cvc,
      registerCard: '0',
    },
    buyer: {
      id: user.id,
      name: ad ?? 'Ad',
      surname: soyad ?? 'Soyad',
      gsmNumber: '+905000000000',
      email: profil?.email ?? user.email ?? '',
      identityNumber: '74300864791',
      registrationAddress: 'Türkiye',
      city: 'İstanbul',
      country: 'Turkey',
    },
    shippingAddress: { contactName: profil?.ad_soyad ?? '', city: 'İstanbul', country: 'Turkey', address: 'Türkiye' },
    billingAddress:  { contactName: profil?.ad_soyad ?? '', city: 'İstanbul', country: 'Turkey', address: 'Türkiye' },
    basketItems: [{
      id: `pro_${plan}`,
      name: `Akıllı Bahçe Pro - ${plan === 'yillik' ? 'Yıllık' : 'Aylık'}`,
      category1: 'Yazılım',
      itemType: 'VIRTUAL',
      price: fiyat,
    }],
  }

  try {
    const res = await fetch(`${IYZICO_BASE}/payment/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader({ price: fiyat, currency: 'TRY' }),
      },
      body: JSON.stringify(odemeIstek),
    })
    const json = await res.json()

    if (json.status === 'success') {
      // Pro üyeliği aktif et
      const bitis = plan === 'yillik'
        ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
        : new Date(Date.now() + 30  * 24 * 60 * 60 * 1000).toISOString()

      await supabase.from('profiles').update({
        is_pro: true,
        pro_bitis: bitis,
      }).eq('id', user.id)

      return NextResponse.json({ basarili: true, bitis })
    }

    return NextResponse.json({ error: json.errorMessage ?? 'Ödeme başarısız' }, { status: 400 })
  } catch (err) {
    return NextResponse.json({ error: 'Ödeme servisi hatası' }, { status: 500 })
  }
}

// GET /api/odeme/iptal — üyelik iptali
export async function DELETE() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  await supabase.from('profiles').update({
    is_pro: false,
    pro_bitis: null,
  }).eq('id', user.id)

  return NextResponse.json({ ok: true })
}
