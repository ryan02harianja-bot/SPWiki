-- ================================================================
-- SP-Wiki: Supabase SQL Schema
-- Jalankan di: Supabase Dashboard -> SQL Editor -> New Query
-- ================================================================

-- 1. TABEL PERANGKAT DAERAH
CREATE TABLE IF NOT EXISTS perangkat_daerah (
  id          TEXT PRIMARY KEY,
  nama        TEXT NOT NULL,
  singkatan   TEXT NOT NULL,
  deskripsi   TEXT NOT NULL DEFAULT '',
  icon        TEXT NOT NULL DEFAULT '🏢',
  warna       TEXT NOT NULL DEFAULT 'blue'
                CHECK (warna IN ('blue','green','red','yellow','orange','pink','purple','teal')),
  urutan      INTEGER NOT NULL DEFAULT 0,
  aktif       BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. TABEL JENIS PELAYANAN
CREATE TABLE IF NOT EXISTS jenis_pelayanan (
  id            TEXT PRIMARY KEY,
  perangkat_id  TEXT NOT NULL REFERENCES perangkat_daerah(id) ON DELETE CASCADE,
  nama          TEXT NOT NULL,
  deskripsi     TEXT NOT NULL DEFAULT '',
  icon          TEXT NOT NULL DEFAULT '📋',
  urutan        INTEGER NOT NULL DEFAULT 0,
  aktif         BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. TABEL STANDAR PELAYANAN
CREATE TABLE IF NOT EXISTS standar_pelayanan (
  id            TEXT PRIMARY KEY,
  layanan_id    TEXT NOT NULL UNIQUE REFERENCES jenis_pelayanan(id) ON DELETE CASCADE,
  dasar_hukum   TEXT[] NOT NULL DEFAULT '{}',
  persyaratan   TEXT[] NOT NULL DEFAULT '{}',
  prosedur      TEXT[] NOT NULL DEFAULT '{}',
  waktu         TEXT NOT NULL DEFAULT '',
  biaya         TEXT NOT NULL DEFAULT '',
  produk        TEXT NOT NULL DEFAULT '',
  pengaduan     TEXT NOT NULL DEFAULT '',
  sarana        TEXT,
  kompetensi    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. INDEX
CREATE INDEX IF NOT EXISTS idx_jenis_pel_perangkat ON jenis_pelayanan(perangkat_id);
CREATE INDEX IF NOT EXISTS idx_standar_layanan     ON standar_pelayanan(layanan_id);

-- 5. AUTO updated_at TRIGGER
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_pd_upd  BEFORE UPDATE ON perangkat_daerah   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_jp_upd  BEFORE UPDATE ON jenis_pelayanan     FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_sp_upd  BEFORE UPDATE ON standar_pelayanan   FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 6. ROW LEVEL SECURITY
ALTER TABLE perangkat_daerah  ENABLE ROW LEVEL SECURITY;
ALTER TABLE jenis_pelayanan   ENABLE ROW LEVEL SECURITY;
ALTER TABLE standar_pelayanan ENABLE ROW LEVEL SECURITY;

-- Publik hanya bisa baca
CREATE POLICY "public select pd" ON perangkat_daerah  FOR SELECT USING (true);
CREATE POLICY "public select jp" ON jenis_pelayanan   FOR SELECT USING (true);
CREATE POLICY "public select sp" ON standar_pelayanan FOR SELECT USING (true);
-- Service role otomatis bypass RLS (untuk operasi admin)

-- ================================================================
-- 7. SEED DATA (6 OPD contoh)
-- ================================================================
INSERT INTO perangkat_daerah (id, nama, singkatan, deskripsi, icon, warna, urutan) VALUES
('dinas-kependudukan','Dinas Kependudukan dan Pencatatan Sipil','Disdukcapil','Menyelenggarakan urusan pemerintahan bidang administrasi kependudukan dan pencatatan sipil','👤','blue',1),
('dpmptsp','Dinas Penanaman Modal dan Pelayanan Terpadu Satu Pintu','DPMPTSP','Menyelenggarakan pelayanan perizinan dan non-perizinan secara terpadu','🏢','green',2),
('dinkes','Dinas Kesehatan','Dinkes','Menyelenggarakan urusan pemerintahan bidang kesehatan di daerah','🏥','red',3),
('dispendik','Dinas Pendidikan','Dispendik','Menyelenggarakan urusan pemerintahan bidang pendidikan dasar dan menengah','🎓','yellow',4),
('disnaker','Dinas Ketenagakerjaan','Disnaker','Menyelenggarakan urusan pemerintahan bidang ketenagakerjaan dan transmigrasi','👷','orange',5),
('dinsos','Dinas Sosial','Dinsos','Menyelenggarakan urusan pemerintahan bidang sosial dan perlindungan masyarakat','❤️','pink',6)
ON CONFLICT (id) DO NOTHING;

INSERT INTO jenis_pelayanan (id, perangkat_id, nama, deskripsi, icon, urutan) VALUES
('ktp-el','dinas-kependudukan','Perekaman & Penerbitan KTP-el','Layanan perekaman biometrik dan penerbitan Kartu Tanda Penduduk Elektronik','🪪',1),
('akta-kelahiran','dinas-kependudukan','Penerbitan Akta Kelahiran','Layanan pencatatan dan penerbitan akta kelahiran bagi warga','👶',2),
('kartu-keluarga','dinas-kependudukan','Penerbitan Kartu Keluarga (KK)','Layanan penerbitan dan perubahan data Kartu Keluarga','🏠',3),
('imb','dpmptsp','Persetujuan Bangunan Gedung (PBG)','Layanan penerbitan Persetujuan Bangunan Gedung untuk konstruksi baru','🏗️',1),
('nib','dpmptsp','Nomor Induk Berusaha (NIB)','Layanan penerbitan Nomor Induk Berusaha melalui sistem OSS','📋',2),
('laik-sehat','dinkes','Sertifikat Laik Sehat Tempat Usaha','Sertifikasi hygiene sanitasi untuk tempat usaha makanan/minuman','🍽️',1),
('izin-klinik','dinkes','Izin Operasional Klinik','Layanan perizinan pendirian klinik pratama dan utama','🩺',2),
('mutasi-siswa','dispendik','Mutasi Siswa Antar Sekolah','Layanan perpindahan/mutasi peserta didik antar satuan pendidikan','🔄',1),
('izin-kursus','dispendik','Izin Pendirian Lembaga Kursus','Perizinan pendirian dan operasional lembaga kursus dan pelatihan','📚',2),
('kartu-kuning','disnaker','Kartu AK/I (Kartu Kuning)','Penerbitan Kartu Tanda Pencari Kerja bagi pencari kerja','🟨',1),
('mediasi-phi','disnaker','Mediasi Perselisihan Hubungan Industrial','Layanan mediasi penyelesaian sengketa antara pekerja dan pengusaha','🤝',2),
('rekomendasi-dtks','dinsos','Rekomendasi DTKS','Verifikasi dan rekomendasi masuk data DTKS untuk penerima bantuan sosial','📊',1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO standar_pelayanan (id, layanan_id, dasar_hukum, persyaratan, prosedur, waktu, biaya, produk, pengaduan, sarana, kompetensi) VALUES
('sp-ktp-el','ktp-el',
  ARRAY['UU Nomor 23 Tahun 2006 tentang Administrasi Kependudukan','UU Nomor 24 Tahun 2013 tentang Perubahan UU No. 23/2006','Permendagri Nomor 9 Tahun 2011 tentang Pedoman Penerbitan KTP berbasis NIK'],
  ARRAY['Fotokopi Kartu Keluarga (KK)','Surat pengantar dari RT/RW yang diketahui Kepala Desa/Lurah','Dokumen perjalanan bagi WNA','Untuk yang sudah pernah merekam tidak perlu syarat tambahan'],
  ARRAY['Pemohon datang ke kantor Disdukcapil atau Mall Pelayanan Publik','Mengambil nomor antrian dan mengisi formulir F1.01','Menyerahkan berkas persyaratan ke petugas loket','Petugas memverifikasi berkas dan melakukan perekaman biometrik','Pemohon menandatangani tanda terima berkas','KTP-el dicetak dan diserahkan kepada pemohon'],
  '1 Hari Kerja (jika blanko tersedia)','Gratis / Tidak dipungut biaya','Kartu Tanda Penduduk Elektronik (KTP-el)',
  'Kotak saran, WhatsApp 0812-XXXX-XXXX, email: pengaduan@disdukcapil.go.id, atau datang ke loket pengaduan',
  'Loket pelayanan, komputer perekaman biometrik, printer KTP-el, sistem SIAK','Operator SIAK bersertifikat, petugas terlatih perekaman biometrik'),

('sp-akta','akta-kelahiran',
  ARRAY['UU Nomor 23 Tahun 2006 tentang Administrasi Kependudukan','Perpres Nomor 25 Tahun 2008 tentang Persyaratan dan Tata Cara Pendaftaran Penduduk'],
  ARRAY['Surat keterangan kelahiran dari dokter/bidan/RS/Puskesmas','Kartu Keluarga orang tua','KTP-el ayah dan ibu','Buku nikah/akta perkawinan orang tua','2 lembar fotokopi masing-masing dokumen'],
  ARRAY['Pemohon datang ke kantor Disdukcapil membawa kelengkapan berkas','Mengambil nomor antrian','Menyerahkan berkas ke petugas loket pencatatan sipil','Petugas memverifikasi dan menginput data ke sistem','Pemohon menandatangani register akta','Akta kelahiran dicetak dan diserahkan'],
  '3 Hari Kerja','Gratis / Tidak dipungut biaya','Akta Kelahiran',
  'Kotak saran, WhatsApp 0812-XXXX-XXXX, email: pengaduan@disdukcapil.go.id',
  'Loket pelayanan, sistem pencatatan sipil, printer akta','Pejabat pencatatan sipil yang telah mendapat diklat'),

('sp-kk','kartu-keluarga',
  ARRAY['UU Nomor 24 Tahun 2013','Permendagri Nomor 108 Tahun 2019'],
  ARRAY['Surat pengantar dari RT/RW','KK lama (untuk perubahan data)','Dokumen pendukung sesuai jenis perubahan','KTP-el kepala keluarga'],
  ARRAY['Pemohon datang ke kantor Disdukcapil','Mengisi formulir permohonan','Menyerahkan berkas persyaratan','Petugas memverifikasi dan memproses data','KK dicetak dan diserahkan'],
  '1 Hari Kerja','Gratis / Tidak dipungut biaya','Kartu Keluarga (KK)',
  'WhatsApp 0812-XXXX-XXXX, email: pengaduan@disdukcapil.go.id', NULL, NULL),

('sp-imb','imb',
  ARRAY['UU Nomor 28 Tahun 2002 tentang Bangunan Gedung','PP Nomor 16 Tahun 2021 tentang Bangunan Gedung','Peraturan Daerah Kabupaten tentang Bangunan Gedung'],
  ARRAY['Formulir permohonan yang sudah diisi','Bukti kepemilikan tanah (SHM/Sertifikat/AJB)','Gambar rencana teknis (site plan, denah, tampak, potongan)','Dokumen lingkungan (SPPL/UKL-UPL)','KTP pemohon','NPWP pemohon'],
  ARRAY['Pemohon mengakses aplikasi SIMBG atau datang ke loket DPMPTSP','Mengisi formulir dan mengunggah berkas','Tim teknis melakukan verifikasi dokumen','Peninjauan lapangan (jika diperlukan)','Penerbitan PBG setelah persyaratan terpenuhi','Pemohon mengambil dokumen PBG'],
  '14 Hari Kerja','Sesuai Retribusi Daerah (berdasarkan luas dan fungsi bangunan)','Dokumen Persetujuan Bangunan Gedung (PBG)',
  'Loket pengaduan DPMPTSP, email: dpmptsp@kabupaten.go.id, Hotline: 0800-XXXX',
  'Loket pelayanan, aplikasi SIMBG, ruang konsultasi teknis','Tim teknis bersertifikat, arsitek/sipil terdaftar'),

('sp-nib','nib',
  ARRAY['PP Nomor 5 Tahun 2021 tentang Penyelenggaraan Perizinan Berusaha Berbasis Risiko','Peraturan BKPM Nomor 4 Tahun 2021'],
  ARRAY['KTP penanggung jawab usaha','NPWP penanggung jawab usaha','Email aktif','Nomor telepon aktif'],
  ARRAY['Pemohon mengakses oss.go.id','Membuat akun dan login ke sistem OSS','Mengisi data profil perusahaan/usaha','Memilih jenis kegiatan usaha (KBLI)','Sistem menerbitkan NIB secara otomatis','Melengkapi perizinan berusaha sesuai risiko'],
  'Real-time / Otomatis','Gratis / Tidak dipungut biaya','Nomor Induk Berusaha (NIB)',
  'DPMPTSP Kabupaten, Hotline OSS: 1500-455', NULL, NULL),

('sp-laik','laik-sehat',
  ARRAY['Permenkes Nomor 1098/Menkes/SK/VII/2003','Permenkes Nomor 2 Tahun 2023'],
  ARRAY['Formulir permohonan bermeterai','Fotokopi KTP pemilik/penanggung jawab','Denah dan foto tempat usaha','Data menu/produk yang dijual','Sertifikat kursus hygiene sanitasi pengelola','Hasil pemeriksaan laboratorium (jika diminta)'],
  ARRAY['Pemohon mengajukan permohonan ke Dinas Kesehatan','Petugas memeriksa kelengkapan berkas','Tim sanitasi melakukan inspeksi lapangan','Penilaian formulir inspeksi sanitasi','Jika memenuhi syarat, sertifikat diterbitkan','Pemohon mengambil sertifikat'],
  '7 Hari Kerja','Sesuai Perda Retribusi Daerah','Sertifikat Laik Sehat',
  'Bagian pengaduan Dinkes, email: dinkes@kabupaten.go.id',
  'Loket pelayanan, formulir inspeksi, laboratorium','Sanitarian tersertifikasi'),

('sp-klinik','izin-klinik',
  ARRAY['Permenkes Nomor 9 Tahun 2014 tentang Klinik','PP Nomor 28 Tahun 2011'],
  ARRAY['Dokumen pendirian badan hukum/usaha','Identitas pemilik (KTP/NIB)','Surat pernyataan kepemilikan/penguasaan bangunan','Denah bangunan klinik','Daftar sarana prasarana dan peralatan medis','Daftar tenaga kesehatan beserta STR','Peraturan internal klinik','SOP pelayanan'],
  ARRAY['Permohonan diajukan ke DPMPTSP dengan tembusan ke Dinkes','Verifikasi kelengkapan dokumen oleh tim Dinkes','Peninjauan lapangan oleh tim penilik Dinkes','Penerbitan rekomendasi teknis dari Dinkes','DPMPTSP menerbitkan izin operasional'],
  '14 Hari Kerja','Sesuai Perda Retribusi','Izin Operasional Klinik',
  'Bidang SDK Dinkes, email: dinkes@kabupaten.go.id', NULL, NULL),

('sp-mutasi','mutasi-siswa',
  ARRAY['UU Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional','Permendikbud Nomor 1 Tahun 2021 tentang PPDB'],
  ARRAY['Surat permohonan dari orang tua/wali','Surat keterangan pindah dari sekolah asal','Rapor terakhir','Surat kelakuan baik dari sekolah asal','Akta kelahiran / KK','Surat keterangan domisili (jika pindah karena domisili)'],
  ARRAY['Orang tua/wali mengajukan permohonan ke sekolah tujuan','Sekolah tujuan mengkonfirmasi ketersediaan tempat','Pemohon mengurus surat keterangan pindah dari sekolah asal','Menyerahkan berkas ke Dinas Pendidikan untuk rekomendasi','Dinas Pendidikan menerbitkan rekomendasi mutasi','Sekolah tujuan menerima siswa berdasarkan rekomendasi'],
  '5 Hari Kerja','Gratis / Tidak dipungut biaya','Surat Rekomendasi Mutasi Siswa',
  'Bidang SD/SMP Dispendik, email: dispendik@kabupaten.go.id', NULL, NULL),

('sp-kursus','izin-kursus',
  ARRAY['UU Nomor 20 Tahun 2003','Permendikbud Nomor 81 Tahun 2013 tentang Pendirian Satuan Pendidikan Nonformal'],
  ARRAY['Formulir permohonan','Akta pendirian badan hukum/yayasan','Dokumen kepemilikan/sewa tempat','Daftar kurikulum dan program kursus','Daftar pendidik beserta kualifikasinya','Daftar sarana prasarana','NPWP lembaga'],
  ARRAY['Permohonan diajukan ke Dinas Pendidikan','Verifikasi kelengkapan dokumen','Peninjauan lapangan','Evaluasi kelayakan lembaga','Penerbitan izin operasional'],
  '10 Hari Kerja','Gratis / Tidak dipungut biaya','Izin Operasional Lembaga Kursus dan Pelatihan',
  'Bidang PAUD dan PNF Dispendik', NULL, NULL),

('sp-kartu-kuning','kartu-kuning',
  ARRAY['UU Nomor 13 Tahun 2003 tentang Ketenagakerjaan','Kepmenaker Nomor KEP-203/MEN/1999'],
  ARRAY['Fotokopi KTP yang masih berlaku','Fotokopi ijazah terakhir','Pas foto 3x4 (2 lembar)','Fotokopi sertifikat/keterampilan (jika ada)'],
  ARRAY['Pemohon datang ke kantor Disnaker','Mengambil nomor antrian','Mengisi formulir AK/I','Menyerahkan berkas ke petugas loket','Petugas memverifikasi dan mencetak kartu AK/I','Pemohon menandatangani dan menerima Kartu Kuning'],
  '1 Hari Kerja (langsung selesai)','Gratis / Tidak dipungut biaya','Kartu Tanda Pencari Kerja (Kartu Kuning / AK-I)',
  'Disnaker Kabupaten, email: disnaker@kabupaten.go.id',
  'Loket pelayanan, komputer, printer kartu','Pengantar kerja terlatih'),

('sp-mediasi','mediasi-phi',
  ARRAY['UU Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial'],
  ARRAY['Surat permohonan mediasi','Identitas para pihak (KTP)','Kronologi perselisihan','Dokumen pendukung terkait perselisihan'],
  ARRAY['Salah satu pihak mengajukan permohonan mediasi ke Disnaker','Disnaker menunjuk mediator','Mediator memanggil para pihak','Sidang mediasi dilaksanakan (maksimal 30 hari)','Jika tercapai kesepakatan, dibuat perjanjian bersama','Jika tidak tercapai, mediator mengeluarkan anjuran'],
  '30 Hari Kalender','Gratis / Tidak dipungut biaya','Perjanjian Bersama atau Anjuran Tertulis',
  'Bidang Hubungan Industrial Disnaker', NULL, NULL),

('sp-dtks','rekomendasi-dtks',
  ARRAY['UU Nomor 13 Tahun 2011 tentang Penanganan Fakir Miskin','Permensos Nomor 3 Tahun 2021 tentang DTKS'],
  ARRAY['KTP dan KK pemohon','Surat keterangan tidak mampu dari desa/kelurahan','Dokumen pendukung kondisi sosial ekonomi','Surat permohonan bermeterai'],
  ARRAY['Pemohon melapor ke desa/kelurahan','Musyawarah desa/kelurahan untuk verifikasi','Data diusulkan ke Dinas Sosial melalui sistem SIKS-NG','Dinas Sosial melakukan verifikasi lapangan','Data diproses dan ditetapkan oleh Bupati','Data disampaikan ke Kemensos untuk diintegrasikan'],
  '30 Hari Kerja (mengikuti siklus pemutakhiran DTKS)','Gratis / Tidak dipungut biaya','Rekomendasi masuk DTKS',
  'Bidang Perlindungan Jaminan Sosial Dinsos', NULL, NULL)
ON CONFLICT (id) DO NOTHING;
