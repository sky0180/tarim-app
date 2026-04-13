const fs = require('fs')

const middleware = `import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

const PUBLIC_ROUTES = ["/auth/login", "/auth/register", "/"]

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  if (!user && !PUBLIC_ROUTES.some(r => path.startsWith(r))) {
    return NextResponse.redirect(new URL("/auth/login", request.url))
  }

  if (user && path.startsWith("/auth")) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons|api).*)"],
}
`

fs.writeFileSync('middleware.ts', middleware, 'utf8')
console.log('middleware.ts duzeltildi!')

const dashboard = `import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  return (
    <div style={{padding: 40}}>
      <h1 style={{fontSize: 28, marginBottom: 8}}>Hos geldiniz!</h1>
      <p style={{color: "#666", marginBottom: 24}}>{user.email}</p>
      <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, maxWidth: 500}}>
        <Link href="/bahce"     style={{padding: 20, background: "white", borderRadius: 12, border: "1px solid #ddd", display: "block", fontWeight: 500}}>Bahcelerim</Link>
        <Link href="/bitki"     style={{padding: 20, background: "white", borderRadius: 12, border: "1px solid #ddd", display: "block", fontWeight: 500}}>Bitkiler</Link>
        <Link href="/operasyon" style={{padding: 20, background: "white", borderRadius: 12, border: "1px solid #ddd", display: "block", fontWeight: 500}}>Operasyonlar</Link>
        <Link href="/finans"    style={{padding: 20, background: "white", borderRadius: 12, border: "1px solid #ddd", display: "block", fontWeight: 500}}>Finanslar</Link>
      </div>
    </div>
  )
}
`

require('fs').mkdirSync('app/dashboard', { recursive: true })
fs.writeFileSync('app/dashboard/page.tsx', dashboard, 'utf8')
console.log('dashboard/page.tsx duzeltildi!')
