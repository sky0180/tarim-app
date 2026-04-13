// Bu dosya `supabase gen types typescript --local` ile otomatik üretilir.
// Manuel olarak da şema'ya göre tutabilirsin.

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          ad_soyad: string | null
          telefon: string | null
          sehir: string | null
          is_pro: boolean
          pro_bitis: string | null
          avatar_url: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      bahceler: {
        Row: {
          id: string
          user_id: string
          ad: string
          konum: string | null
          alan_m2: number | null
          urun_tipi: string | null
          notlar: string | null
          qr_kod: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['bahceler']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['bahceler']['Insert']>
      }
      bitkiler: {
        Row: {
          id: string
          bahce_id: string
          user_id: string
          ad: string
          tur: string | null
          ekim_tarihi: string | null
          hasat_tarihi: string | null
          durum: 'saglikli' | 'hasta' | 'hasat_bekleniyor' | 'hasad_edildi'
          foto_url: string | null
          notlar: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['bitkiler']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['bitkiler']['Insert']>
      }
      operasyonlar: {
        Row: {
          id: string
          bahce_id: string
          user_id: string
          tip: 'sulama' | 'ilaclama' | 'gübreleme' | 'budama' | 'hasat' | 'diger'
          tarih: string
          notlar: string | null
          maliyet: number | null
          tamamlandi: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['operasyonlar']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['operasyonlar']['Insert']>
      }
      harcamalar: {
        Row: {
          id: string
          user_id: string
          bahce_id: string | null
          kategori: 'tohum' | 'gübre' | 'ilaç' | 'ekipman' | 'işçilik' | 'diger'
          miktar: number
          para_birimi: string
          tarih: string
          aciklama: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['harcamalar']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['harcamalar']['Insert']>
      }
      gelirler: {
        Row: {
          id: string
          user_id: string
          bahce_id: string | null
          urun: string
          miktar_kg: number | null
          gelir: number
          para_birimi: string
          tarih: string
          aciklama: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['gelirler']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['gelirler']['Insert']>
      }
      ai_sohbetler: {
        Row: {
          id: string
          user_id: string
          mesajlar: Json
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['ai_sohbetler']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['ai_sohbetler']['Insert']>
      }
    }
    Views: {}
    Functions: {}
    Enums: {}
  }
}

// Yardımcı tipler
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Bahce = Database['public']['Tables']['bahceler']['Row']
export type Bitki = Database['public']['Tables']['bitkiler']['Row']
export type Operasyon = Database['public']['Tables']['operasyonlar']['Row']
export type Harcama = Database['public']['Tables']['harcamalar']['Row']
export type Gelir = Database['public']['Tables']['gelirler']['Row']
