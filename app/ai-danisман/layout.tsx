import { Sidebar } from "@/components/layout/Sidebar"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto bg-stone-50">
        <div className="pt-14 lg:pt-0">
          <div className="max-w-5xl mx-auto p-4 lg:p-6">
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
