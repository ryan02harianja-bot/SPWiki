'use client'
import { PerangkatWithLayanan, LayananWithStandar } from '@/lib/supabase'
import { getColor } from '@/lib/colors'
import { ArrowLeft, Clock, Banknote, Package, MessageSquare, Scale, CheckCircle2, ListOrdered, Share2, Printer } from 'lucide-react'
import clsx from 'clsx'

const Sec = ({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-5">
    <div className="flex items-center gap-2.5 mb-4">
      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600">{icon}</div>
      <h3 className="font-semibold text-slate-800 text-sm">{title}</h3>
    </div>
    {children}
  </div>
)

export default function StandarPelayananDetail({ perangkat, layanan, onBack, onBackToPerangkat }:
  { perangkat: PerangkatWithLayanan; layanan: LayananWithStandar; onBack:()=>void; onBackToPerangkat:()=>void }) {
  const c = getColor(perangkat.warna)
  const sp = layanan.standar_pelayanan

  const share = async () => {
    if (navigator.share) { await navigator.share({ title: layanan.nama, url: window.location.href }) }
    else { navigator.clipboard.writeText(window.location.href); alert('Link disalin!') }
  }

  if (!sp) return (
    <div className="text-center py-20">
      <p className="text-slate-400">Standar pelayanan belum tersedia untuk layanan ini.</p>
      <button onClick={onBack} className="btn-ghost mt-4"><ArrowLeft className="w-4 h-4" />Kembali</button>
    </div>
  )

  return (
    <div className="animate-slide-up">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-5 text-sm flex-wrap">
        <button onClick={onBackToPerangkat} className="text-slate-400 hover:text-slate-600">Beranda</button>
        <span className="text-slate-300">/</span>
        <button onClick={onBack} className="text-slate-400 hover:text-slate-600 truncate max-w-[160px]">{perangkat.singkatan}</button>
        <span className="text-slate-300">/</span>
        <span className="text-slate-600 font-medium truncate max-w-[160px]">{layanan.nama}</span>
      </div>

      {/* Hero */}
      <div className={clsx('rounded-2xl p-6 mb-6 border', c.light, c.border)}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center text-3xl shadow-sm ring-1 ring-inset ring-slate-100 flex-shrink-0">{layanan.icon}</div>
            <div>
              <span className={clsx('badge mb-2', c.badge)}>{perangkat.singkatan}</span>
              <h1 className="font-display font-semibold text-slate-900 text-xl leading-snug">{layanan.nama}</h1>
              <p className="text-sm text-slate-600 mt-1">{layanan.deskripsi}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={share} className="btn-ghost text-xs py-1.5 px-2.5"><Share2 className="w-3.5 h-3.5" /><span className="hidden sm:inline">Bagikan</span></button>
            <button onClick={() => window.print()} className="btn-ghost text-xs py-1.5 px-2.5 print:hidden"><Printer className="w-3.5 h-3.5" /><span className="hidden sm:inline">Cetak</span></button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-slate-200/80">
          <div className="text-center">
            <p className="section-title mb-1">Waktu</p>
            <p className="text-sm font-semibold text-slate-800 flex items-center justify-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-500" />{sp.waktu.split(' ').slice(0,2).join(' ')}</p>
          </div>
          <div className="text-center border-x border-slate-200">
            <p className="section-title mb-1">Biaya</p>
            <p className="text-sm font-semibold text-slate-800 flex items-center justify-center gap-1"><Banknote className="w-3.5 h-3.5 text-slate-500" />{sp.biaya.includes('Gratis') ? 'Gratis' : 'Berbayar'}</p>
          </div>
          <div className="text-center">
            <p className="section-title mb-1">Tahapan</p>
            <p className="text-sm font-semibold text-slate-800">{sp.prosedur.length} langkah</p>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <Sec icon={<CheckCircle2 className="w-4 h-4" />} title="Persyaratan">
            <ul className="space-y-2">
              {sp.persyaratan.map((p, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className={clsx('w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5', c.badge)}>{i+1}</span>{p}
                </li>
              ))}
            </ul>
          </Sec>
          <Sec icon={<ListOrdered className="w-4 h-4" />} title="Prosedur / Alur Pelayanan">
            <div className="space-y-3">
              {sp.prosedur.map((p, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center flex-shrink-0">
                    <div className={clsx('w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white', c.bg)}>{i+1}</div>
                    {i < sp.prosedur.length - 1 && <div className="w-px flex-1 bg-slate-200 my-1.5 min-h-[16px]" />}
                  </div>
                  <div className="pb-3 flex-1"><p className="text-sm text-slate-700 leading-relaxed">{p}</p></div>
                </div>
              ))}
            </div>
          </Sec>
        </div>

        <div className="space-y-4">
          <Sec icon={<Scale className="w-4 h-4" />} title="Dasar Hukum">
            <ul className="space-y-2">
              {sp.dasar_hukum.map((d, i) => (
                <li key={i} className="text-xs text-slate-600 leading-relaxed flex gap-2">
                  <span className="text-slate-300 mt-0.5 flex-shrink-0">•</span>{d}
                </li>
              ))}
            </ul>
          </Sec>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
              <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center"><Package className="w-4 h-4 text-slate-600" /></div>Detail Standar
            </h3>
            <div className="space-y-3">
              <div><p className="section-title">Produk Layanan</p><p className="text-sm text-slate-700">{sp.produk}</p></div>
              <div>
                <p className="section-title">Waktu Penyelesaian</p>
                <div className="flex items-center gap-2"><Clock className={clsx('w-4 h-4', c.text)} /><p className="text-sm text-slate-700 font-medium">{sp.waktu}</p></div>
              </div>
              <div>
                <p className="section-title">Biaya</p>
                <div className="flex items-center gap-2"><Banknote className={clsx('w-4 h-4', c.text)} /><p className="text-sm text-slate-700 font-medium">{sp.biaya}</p></div>
              </div>
              {sp.sarana && <div><p className="section-title">Sarana & Prasarana</p><p className="text-sm text-slate-600">{sp.sarana}</p></div>}
              {sp.kompetensi && <div><p className="section-title">Kompetensi Pelaksana</p><p className="text-sm text-slate-600">{sp.kompetensi}</p></div>}
            </div>
          </div>

          <Sec icon={<MessageSquare className="w-4 h-4" />} title="Pengaduan">
            <p className="text-sm text-slate-600 leading-relaxed">{sp.pengaduan}</p>
          </Sec>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-slate-200">
        <button onClick={onBack} className="btn-ghost"><ArrowLeft className="w-4 h-4" />Kembali ke daftar layanan {perangkat.singkatan}</button>
      </div>
    </div>
  )
}
