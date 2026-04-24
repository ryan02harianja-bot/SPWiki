import { createClient } from '@supabase/supabase-js'

const url  = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(url, anon)

export function adminClient() {
  return createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

// ── Tipe data ──────────────────────────────────────────────
export interface PerangkatDaerahRow {
  id: string; nama: string; singkatan: string; deskripsi: string
  icon: string; warna: string; urutan: number; aktif: boolean
  created_at: string; updated_at: string
}

export interface JenisPelayananRow {
  id: string; perangkat_id: string; nama: string; deskripsi: string
  icon: string; urutan: number; aktif: boolean
  created_at: string; updated_at: string
}

export interface StandarPelayananRow {
  id: string; layanan_id: string
  dasar_hukum: string[]; persyaratan: string[]; prosedur: string[]
  waktu: string; biaya: string; produk: string; pengaduan: string
  sarana: string | null; kompetensi: string | null
  created_at: string; updated_at: string
}

export interface LayananWithStandar extends JenisPelayananRow {
  standar_pelayanan: StandarPelayananRow | null
}

export interface PerangkatWithLayanan extends PerangkatDaerahRow {
  jenis_pelayanan: LayananWithStandar[]
}
