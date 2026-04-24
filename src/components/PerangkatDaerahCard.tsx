'use client'
import { PerangkatWithLayanan } from '@/lib/supabase'
import { getColor } from '@/lib/colors'
import { ChevronRight } from 'lucide-react'
import clsx from 'clsx'

export default function PerangkatDaerahCard({ pd, onClick, index }: { pd: PerangkatWithLayanan; onClick:(id:string)=>void; index:number }) {
  const c = getColor(pd.warna)
  return (
    <button onClick={() => onClick(pd.id)}
      className="group w-full text-left bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg hover:-translate-y-0.5 hover:border-slate-300 transition-all duration-200 animate-slide-up"
      style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'both' }}>
      <div className="flex items-start gap-4">
        <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ring-1 ring-inset', c.light, c.border)}>
          {pd.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className={clsx('badge mb-1.5', c.badge)}>{pd.singkatan}</span>
              <h3 className="font-semibold text-slate-900 text-sm leading-snug group-hover:text-brand-700 transition-colors line-clamp-2">{pd.nama}</h3>
            </div>
            <ChevronRight className="w-4 h-4 flex-shrink-0 mt-0.5 text-slate-300 group-hover:translate-x-0.5 transition-all" />
          </div>
          <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">{pd.deskripsi}</p>
          <div className="flex items-center gap-1.5 mt-3">
            <div className={clsx('w-1.5 h-1.5 rounded-full', c.dot)} />
            <span className="text-xs text-slate-400">{pd.jenis_pelayanan?.length || 0} jenis layanan</span>
          </div>
        </div>
      </div>
    </button>
  )
}
