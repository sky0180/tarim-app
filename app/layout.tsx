import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Akilli Bahce', template: '%s | Akilli Bahce' },
  description: 'Bahcenizi, bitkilerinizi ve tarimsal operasyonlarinizi kolayca yonetin.',
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  themeColor: '#547136',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID

  return (
    <html lang="tr">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#547136" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Akilli Bahce" />
        {adsenseId && (
          <script
            async
            src={"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + adsenseId}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body style={{ margin: 0, fontFamily: '-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif' }}>
        {children}
      </body>
    </html>
  )
}
