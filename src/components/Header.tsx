'use client'
import { useState, useRef, useEffect } from 'react'
import { Search, X, Building2, FileText } from 'lucide-react'
import { PerangkatWithLayanan } from '@/lib/supabase'

interface Props {
  allPerangkat: PerangkatWithLayanan[]
  onSelectPerangkat: (id: string) => void
  onSelectLayanan: (perangkatId: string, layananId: string) => void
}

interface Result {
  type: 'perangkat' | 'layanan'
  perangkatId: string
  perangkatNama: string
  singkatan: string
  layananId?: string
  layananNama?: string
  layananIcon?: string
}

function hl(text: string, q: string) {
  if (!q) return text
  const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  return text.replace(re, '<mark>$1</mark>')
}

export default function Header({ allPerangkat, onSelectPerangkat, onSelectLayanan }: Props) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Result[]>([])
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const q = query.toLowerCase().trim()
    if (q.length < 2) { setResults([]); setOpen(false); return }
    const r: Result[] = []
    for (const pd of allPerangkat) {
      if (pd.nama.toLowerCase().includes(q) || pd.singkatan.toLowerCase().includes(q)) {
        r.push({ type: 'perangkat', perangkatId: pd.id, perangkatNama: pd.nama, singkatan: pd.singkatan })
      }
      for (const l of pd.jenis_pelayanan || []) {
        if (l.nama.toLowerCase().includes(q) || l.deskripsi.toLowerCase().includes(q)) {
          r.push({ type: 'layanan', perangkatId: pd.id, perangkatNama: pd.nama, singkatan: pd.singkatan, layananId: l.id, layananNama: l.nama, layananIcon: l.icon })
        }
      }
    }
    setResults(r.slice(0, 8))
    setOpen(true)
  }, [query, allPerangkat])

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const select = (r: Result) => {
    setOpen(false); setQuery('')
    if (r.type === 'perangkat') onSelectPerangkat(r.perangkatId)
    else if (r.layananId) onSelectLayanan(r.perangkatId, r.layananId)
  }

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-4">
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shadow-sm">
            <span className="text-white font-display font-bold text-sm">SP</span>
          </div>
          <div className="hidden sm:block">
            <span className="font-display font-semibold text-slate-900 text-base leading-none block">SP-Wiki</span>
            <span className="text-xs text-slate-400 leading-none">Standar Pelayanan Publik</span>
          </div>
        </div>

        <div className="flex-1 relative" ref={ref}>
          <div className={`flex items-center gap-2 border rounded-xl px-3 h-10 transition-all ${open && results.length > 0 ? 'border-brand-400 ring-2 ring-brand-100 bg-white' : 'border-slate-200 bg-slate-50 hover:border-slate-300'}`}>
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <input ref={inputRef} type="text" placeholder="Cari layanan atau perangkat daerah..."
              value={query} onChange={e => setQuery(e.target.value)}
              onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); setQuery('') } }}
              className="flex-1 bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none" />
            {query && <button onClick={() => { setQuery(''); setOpen(false) }} className="text-slate-400 hover:text-slate-600"><X className="w-3.5 h-3.5" /></button>}
          </div>

          {open && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden animate-slide-up">
              {results.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-400">Tidak ditemukan hasil untuk &quot;{query}&quot;</div>
              ) : (
                <div className="max-h-80 overflow-y-auto py-2">
                  {results.map((r, i) => (
                    <button key={i} onClick={() => select(r)} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center gap-3 transition-colors">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-sm ${r.type === 'perangkat' ? 'bg-brand-100' : 'bg-slate-100'}`}>
                        {r.type === 'perangkat' ? <Building2 className="w-3.5 h-3.5 text-brand-600" /> : r.layananIcon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate"
                          dangerouslySetInnerHTML={{ __html: hl(r.type === 'layanan' ? r.layananNama! : r.perangkatNama, query) }} />
                        <p className="text-xs text-slate-400 truncate">{r.type === 'perangkat' ? 'Perangkat Daerah' : r.singkatan}</p>
                      </div>
                      {r.type === 'layanan' && <FileText className="w-3.5 h-3.5 text-slate-300 flex-shrink-0 ml-auto" />}
                    </button>
                  ))}
                </div>
              )}
              <div className="border-t border-slate-100 px-4 py-2 text-[10px] text-slate-400">{results.length} hasil ditemukan</div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
