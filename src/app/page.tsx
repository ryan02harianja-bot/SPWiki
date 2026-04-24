'use client'
import { useState, useEffect } from 'react'
import { supabase, PerangkatWithLayanan, LayananWithStandar } from '@/lib/supabase'
import Header from '@/components/Header'
import PerangkatDaerahCard from '@/components/PerangkatDaerahCard'
import LayananList from '@/components/LayananList'
import StandarPelayananDetail from '@/components/StandarPelayananDetail'
import { BookOpen, Users, Building2, Loader2 } from 'lucide-react'

type View = 'home' | 'perangkat' | 'layanan'

export default function HomePage() {
  const [view, setView] = useState<View>('home')
  const [all, setAll] = useState<PerangkatWithLayanan[]>([])
  const [pd, setPd] = useState<PerangkatWithLayanan | null>(null)
  const [layanan, setLayanan] = useState<LayananWithStandar | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('perangkat_daerah').select('*, jenis_pelayanan(*, standar_pelayanan(*))').eq('aktif', true).order('urutan')
      .then(({ data }) => { if (data) setAll(data as PerangkatWithLayanan[]); setLoading(false) })
  }, [])

  const totalLayanan = all.reduce((a, p) => a + (p.jenis_pelayanan?.length || 0), 0)
  const scroll = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const selectPd = (id: string) => {
    const p = all.find(x => x.id === id)
    if (p) { setPd(p); setLayanan(null); setView('perangkat'); scroll() }
  }
  const selectLayanan = (pdId: string, lId: string) => {
    const p = all.find(x => x.id === pdId)
    if (p) { const l = p.jenis_pelayanan?.find(x => x.id === lId); if (l) { setPd(p); setLayanan(l); setView('layanan'); scroll() } }
  }
  const goHome = () => { setView('home'); setPd(null); setLayanan(null); scroll() }
  const goPd = () => { setView('perangkat'); setLayanan(null); scroll() }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header allPerangkat={all} onSelectPerangkat={selectPd} onSelectLayanan={selectLayanan} />
      <main className="max-w-6xl mx-auto px-4 py-8">

        {view === 'home' && (
          <div>
            <div className="text-center mb-10 animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 rounded-full px-4 py-1.5 text-xs font-semibold mb-5 border border-brand-200">
                <BookOpen className="w-3.5 h-3.5" /> Ensiklopedia Standar Pelayanan Publik
              </div>
              <h1 className="font-display font-semibold text-3xl sm:text-4xl text-slate-900 mb-3 leading-tight">
                Temukan Standar Pelayanan<br /><span className="text-brand-600">Perangkat Daerah</span>
              </h1>
              <p className="text-slate-500 text-base max-w-xl mx-auto leading-relaxed">
                Informasi lengkap persyaratan, prosedur, waktu, dan biaya setiap layanan publik di seluruh Perangkat Daerah Kabupaten.
              </p>
              <div className="flex items-center justify-center gap-8 mt-7">
                {[
                  { val: all.length, label: 'Perangkat Daerah', icon: <Building2 className="w-3 h-3" /> },
                  { val: totalLayanan, label: 'Jenis Layanan', icon: <BookOpen className="w-3 h-3" /> },
                  { val: 24, label: 'Jam Akses', icon: <Users className="w-3 h-3" /> },
                ].map((s, i) => (
                  <div key={i} className="text-center">
                    {i > 0 && <></>}
                    <p className="text-2xl font-display font-bold text-slate-900">{s.val}</p>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1 justify-center">{s.icon}{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-3">
                <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
                <p className="text-sm text-slate-400">Memuat data...</p>
              </div>
            ) : (
              <div>
                <p className="section-title">Pilih Perangkat Daerah</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {all.map((p, i) => <PerangkatDaerahCard key={p.id} pd={p} onClick={selectPd} index={i} />)}
                </div>
              </div>
            )}

            <div className="mt-12 pt-8 border-t border-slate-200 text-center">
              <p className="text-xs text-slate-400">Data standar pelayanan berdasarkan regulasi yang berlaku. Untuk informasi terkini, hubungi Perangkat Daerah terkait.</p>
            </div>
          </div>
        )}

        {view === 'perangkat' && pd && (
          <LayananList perangkat={pd} onBack={goHome}
            onSelect={l => { setLayanan(l); setView('layanan'); scroll() }} />
        )}

        {view === 'layanan' && pd && layanan && (
          <StandarPelayananDetail perangkat={pd} layanan={layanan} onBack={goPd} onBackToPerangkat={goHome} />
        )}
      </main>
    </div>
  )
}
