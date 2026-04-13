import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import type { Bahce, Profile } from '@/lib/types/database'

// Oturum açmış kullanıcıyı getir
export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      setLoading(false)
    })
  }, [])

  return { user, loading }
}

// Kullanıcı profilini getir
export function useProfil() {
  const { user } = useUser()
  const [profil, setProfil] = useState<Profile | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('*').eq('id', user.id).single()
      .then(({ data }) => setProfil(data))
  }, [user?.id])

  return profil
}

// Bahçe listesini client tarafından getir
export function useBahceler() {
  const [bahceler, setBahceler] = useState<Bahce[]>([])
  const [loading, setLoading] = useState(true)

  const yukle = () => {
    fetch('/api/bahce')
      .then(r => r.json())
      .then(d => setBahceler(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { yukle() }, [])

  return { bahceler, loading, yukle }
}
