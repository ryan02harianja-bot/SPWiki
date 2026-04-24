# SP-Wiki — Ensiklopedia Standar Pelayanan Publik

Aplikasi web untuk memudahkan masyarakat dan pegawai dalam mencari Standar Pelayanan di seluruh Perangkat Daerah Kabupaten.

## 🚀 Cara Deploy (Step by Step)

### LANGKAH 1 — Setup Supabase

1. Buka [supabase.com](https://supabase.com) → Login → pilih project kamu
2. Buka menu **SQL Editor** di sidebar kiri
3. Klik **New Query** → paste seluruh isi file `supabase-schema.sql` → klik **Run**
4. Tunggu hingga muncul "Success" — tabel dan data awal sudah terbuat

### LANGKAH 2 — Siapkan Environment Variables

Buat file `.env.local` di root project (jangan di-commit ke GitHub):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
ADMIN_PASSWORD=password_rahasia_kamu
```

Cara dapat nilai-nilai di atas:
- **SUPABASE_URL**: Supabase Dashboard → Settings → General → Project URL
- **ANON_KEY**: Settings → API Keys → anon public
- **SERVICE_ROLE_KEY**: Settings → API Keys → service_role → Reveal
- **ADMIN_PASSWORD**: bebas kamu tentukan sendiri

### LANGKAH 3 — Jalankan Lokal (opsional, untuk test)

```bash
npm install
npm run dev
```

Buka http://localhost:3000

### LANGKAH 4 — Push ke GitHub

```bash
git init
git add .
git commit -m "first commit"
git remote add origin https://github.com/USERNAME/sp-wiki.git
git push -u origin main
```

### LANGKAH 5 — Deploy ke Vercel

1. Buka [vercel.com](https://vercel.com) → New Project → Import repo GitHub
2. Di halaman konfigurasi, buka **Environment Variables**
3. Tambahkan satu per satu keempat env var di atas (sama seperti `.env.local`)
4. Klik **Deploy**

Selesai! Aplikasi live di `https://nama-project.vercel.app`

---

## 🔐 Akses Halaman Admin

Buka `/admin` → Login dengan `ADMIN_PASSWORD` yang sudah kamu set.

**Fitur admin:**
- ➕ Tambah / ✏️ Edit / 🗑️ Hapus Perangkat Daerah
- ➕ Tambah / ✏️ Edit / 🗑️ Hapus Jenis Layanan
- 📝 Kelola seluruh standar pelayanan (dasar hukum, persyaratan, prosedur, waktu, biaya, dll)
- 👁️ Aktif/non-aktif OPD atau layanan tanpa menghapus data

---

## 📁 Struktur Project

```
src/
├── app/
│   ├── page.tsx              # Halaman publik utama
│   ├── layout.tsx
│   ├── globals.css
│   ├── admin/
│   │   ├── page.tsx          # Dashboard admin (CRUD)
│   │   └── login/page.tsx    # Halaman login admin
│   └── api/
│       ├── auth/route.ts     # Login/logout API
│       ├── perangkat/route.ts # CRUD OPD
│       └── layanan/route.ts  # CRUD layanan + standar
├── components/
│   ├── Header.tsx
│   ├── PerangkatDaerahCard.tsx
│   ├── LayananList.tsx
│   └── StandarPelayananDetail.tsx
└── lib/
    ├── supabase.ts           # Supabase client & tipe data
    ├── colors.ts             # Mapping warna OPD
    └── admin-auth.ts         # Auth helper
```

---

## 🛠️ Tech Stack

- **Next.js 14** (App Router)
- **Supabase** (PostgreSQL database)
- **Tailwind CSS**
- **Lucide React** (icons)
- **Deploy**: Vercel

## 📝 Catatan

- Jangan commit file `.env.local` ke GitHub
- `supabase-schema.sql` aman untuk di-commit (tidak mengandung credential)
- Service role key HANYA digunakan di server-side API routes, tidak pernah exposed ke browser
