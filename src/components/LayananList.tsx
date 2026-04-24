'use client'
import { PerangkatWithLayanan, LayananWithStandar } from '@/lib/supabase'
import { getColor } from '@/lib/colors'
import { ArrowLeft, Clock, Banknote, ChevronRight } from 'lucide-react'
import clsx from 'clsx'

export default function LayananList({ perangkat, onBack, onSelect }: { perangkat: PerangkatWithLayanan; onBack:()=>void; onSelect:(l:LayananWithStandar)=>void }) {
  const c = getColor(perangkat.warna)
  return (
    <div className="animate-slide-up">
      <button onClick={onBack} className="btn-ghost mb-5 -ml-1"><ArrowLeft className="w-4 h-4" />Semua Perangkat Daerah</button>
      <div className={clsx('rounded-2xl p-6 mb-6 border', c.light, c.border)}>
        <div className="flex items-center gap-4">
          <div className={clsx('w-14 h-14 rounded-xl flex items-center justify-center text-3xl ring-1 ring-inset bg-white', c.border)}>{perangkat.icon}</div>
          <div>
            <span className={clsx('badge mb-1', c.badge)}>{perangkat.singkatan}</span>
            <h2 className="font-display font-semibold text-slate-900 text-lg leading-snug">{perangkat.nama}</h2>
            <p className="text-sm text-slate-600 mt-0.5">{perangkat.deskripsi}</p>
          </div>
        </div>
      </div>

      <p className="section-title">Jenis Layanan Tersedia</p>
      <div className="space-y-3">
        {(perangkat.jenis_pelayanan || []).map((l, i) => (
          <button key={l.id} onClick={() => onSelect(l)}
            className="group w-full text-left bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md hover:-translate-y-0.5 hover:border-slate-300 transition-all duration-200 animate-slide-in"
            style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}>
            <div className="flex items-center gap-4">
              <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0', c.light)}>{l.icon}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-800 text-sm">{l.nama}</h3>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{l.deskripsi}</p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="w-3 h-3" />{l.standar_pelayanan?.waktu?.split(' ').slice(0, 3).join(' ') || '-'}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Banknote className="w-3 h-3" />{l.standar_pelayanan?.biaya?.includes('Gratis') ? 'Gratis' : 'Berbayar'}
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
