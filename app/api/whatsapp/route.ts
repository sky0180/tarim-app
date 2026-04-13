import { NextResponse } from 'next/server'

// Twilio veya WhatsApp Business API kullanılır
// Twilio sandbox için: https://console.twilio.com/us1/develop/sms/try-it-out/whatsapp-learn
export async function POST(request: Request) {
  const { telefon, mesaj } = await request.json()

  const accountSid = process.env.TWILIO_ACCOUNT_SID
  const authToken  = process.env.TWILIO_AUTH_TOKEN
  const whatsappFrom = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886' // Twilio sandbox

  if (!accountSid || !authToken) {
    // Demo mod - gerçek API yok
    console.log('WhatsApp Demo:', telefon, mesaj)
    return NextResponse.json({ ok: true, demo: true, mesaj: 'Demo mod - gercek Twilio API key gerekli' })
  }

  const formData = new URLSearchParams({
    From: whatsappFrom,
    To: 'whatsapp:' + telefon,
    Body: mesaj,
  })

  try {
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      }
    )
    const json = await res.json()
    if (!res.ok) throw new Error(json.message)
    return NextResponse.json({ ok: true, sid: json.sid })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
