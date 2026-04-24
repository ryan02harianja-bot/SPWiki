'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, ChevronDown, ChevronRight, LogOut, Loader2, X, Check, AlertTriangle, ExternalLink } from 'lucide-react'
import clsx from 'clsx'

// ── Tipe ──────────────────────────────────────────────────────
interface Standar {
  id?: string; layanan_id?: string
  dasar_hukum: string[]; persyaratan: string[]; prosedur: string[]
  waktu: string; biaya: string; produk: string; pengaduan: string
  sarana: string; kompetensi: string
}
interface Layanan { id: string; perangkat_id: string; nama: string; deskripsi: string; icon: string; urutan: number; aktif: boolean; standar_pelayanan: Standar | null }
interface Perangkat { id: string; nama: string; singkatan: string; deskripsi: string; icon: string; warna: string; urutan: number; aktif: boolean; jenis_pelayanan?: { count: number }[] }

const WARNA = ['blue','green','red','yellow','orange','pink','purple','teal']
const WARNA_CLS: Record<string, string> = {
  blue:'bg-blue-100 text-blue-700', green:'bg-emerald-100 text-emerald-700', red:'bg-rose-100 text-rose-700',
  yellow:'bg-amber-100 text-amber-700', orange:'bg-orange-100 text-orange-700', pink:'bg-pink-100 text-pink-700',
  purple:'bg-purple-100 text-purple-700', teal:'bg-teal-100 text-teal-700',
}

const emptyStandar = (): Standar => ({ dasar_hukum:[], persyaratan:[], prosedur:[], waktu:'', biaya:'', produk:'', pengaduan:'', sarana:'', kompetensi:'' })
const emptyLayanan = (pdId: string): Omit<Layanan,'id'> => ({ perangkat_id:pdId, nama:'', deskripsi:'', icon:'📋', urutan:0, aktif:true, standar_pelayanan: emptyStandar() })
const emptyPd = (): Omit<Perangkat,'id'> => ({ nama:'', singkatan:'', deskripsi:'', icon:'🏢', warna:'blue', urutan:0, aktif:true })

// ── Array field helper ─────────────────────────────────────────
function ArrayField({ label, value, onChange }: { label:string; value:string[]; onChange:(v:string[])=>void }) {
  const add = () => onChange([...value, ''])
  const upd = (i:number, v:string) => { const a=[...value]; a[i]=v; onChange(a) }
  const del = (i:number) => onChange(value.filter((_,j)=>j!==i))
  return (
    <div>
      <label className="label">{label}</label>
      <div className="space-y-2">
        {value.map((v,i) => (
          <div key={i} className="flex gap-2">
            <input className="input flex-1" value={v} onChange={e=>upd(i,e.target.value)} placeholder={`${label} ${i+1}`} />
            <button type="button" onClick={()=>del(i)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><X className="w-4 h-4" /></button>
          </div>
        ))}
        <button type="button" onClick={add} className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
          <Plus className="w-3.5 h-3.5" /> Tambah {label}
        </button>
      </div>
    </div>
  )
}

// ── Modal Layanan ──────────────────────────────────────────────
function LayananModal({ layanan, pdId, onClose, onSaved }: { layanan: Layanan|null; pdId:string; onClose:()=>void; onSaved:()=>void }) {
  const isEdit = !!layanan
  const [form, setForm] = useState<Omit<Layanan,'id'> & { id?:string }>(
    layanan ? { ...layanan, standar_pelayanan: layanan.standar_pelayanan || emptyStandar() } : emptyLayanan(pdId)
  )
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const [tab, setTab] = useState<'info'|'standar'>('info')

  const sp = form.standar_pelayanan || emptyStandar()
  const setSp = (s: Standar) => setForm(f => ({ ...f, standar_pelayanan: s }))
  const setF = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }))

  const slugify = (s:string) => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')

  const submit = async () => {
    setLoading(true); setErr('')
    const payload = { ...form, id: isEdit ? form.id : slugify(form.nama) || Date.now().toString(), standar: form.standar_pelayanan }
    const res = await fetch('/api/layanan', { method: isEdit ? 'PUT' : 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) })
    if (res.ok) { onSaved() }
    else { const d = await res.json(); setErr(d.error || 'Gagal menyimpan'); setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="font-display font-semibold text-lg text-slate-900">{isEdit ? 'Edit Layanan' : 'Tambah Layanan Baru'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5 text-slate-500" /></button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          {(['info','standar'] as const).map(t => (
            <button key={t} onClick={()=>setTab(t)} className={clsx('px-6 py-3 text-sm font-medium transition-colors border-b-2 -mb-px',
              tab===t ? 'border-brand-500 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700')}>
              {t === 'info' ? 'Informasi Layanan' : 'Standar Pelayanan'}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {tab === 'info' ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="label">Nama Layanan *</label>
                  <input className="input" value={form.nama} onChange={e=>setF('nama',e.target.value)} placeholder="Contoh: Perekaman KTP-el" />
                </div>
                <div>
                  <label className="label">Icon (Emoji)</label>
                  <input className="input" value={form.icon} onChange={e=>setF('icon',e.target.value)} placeholder="📋" />
                </div>
                <div>
                  <label className="label">Urutan</label>
                  <input type="number" className="input" value={form.urutan} onChange={e=>setF('urutan',+e.target.value)} />
                </div>
                <div className="col-span-2">
                  <label className="label">Deskripsi Singkat</label>
                  <textarea className="input" rows={2} value={form.deskripsi} onChange={e=>setF('deskripsi',e.target.value)} placeholder="Deskripsi singkat layanan ini..." />
                </div>
                <div className="col-span-2 flex items-center gap-3">
                  <input type="checkbox" id="aktif-l" checked={form.aktif} onChange={e=>setF('aktif',e.target.checked)} className="w-4 h-4 accent-brand-600" />
                  <label htmlFor="aktif-l" className="text-sm text-slate-700">Layanan aktif (tampil di halaman publik)</label>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Waktu Penyelesaian *</label>
                  <input className="input" value={sp.waktu} onChange={e=>setSp({...sp,waktu:e.target.value})} placeholder="Contoh: 3 Hari Kerja" />
                </div>
                <div>
                  <label className="label">Biaya *</label>
                  <input className="input" value={sp.biaya} onChange={e=>setSp({...sp,biaya:e.target.value})} placeholder="Contoh: Gratis / Tidak dipungut biaya" />
                </div>
                <div className="col-span-2">
                  <label className="label">Produk Layanan *</label>
                  <input className="input" value={sp.produk} onChange={e=>setSp({...sp,produk:e.target.value})} placeholder="Contoh: Kartu Tanda Penduduk Elektronik (KTP-el)" />
                </div>
                <div className="col-span-2">
                  <label className="label">Pengaduan</label>
                  <textarea className="input" rows={2} value={sp.pengaduan} onChange={e=>setSp({...sp,pengaduan:e.target.value})} placeholder="Cara menyampaikan pengaduan..." />
                </div>
                <div className="col-span-2">
                  <label className="label">Sarana & Prasarana</label>
                  <input className="input" value={sp.sarana||''} onChange={e=>setSp({...sp,sarana:e.target.value})} placeholder="(opsional)" />
                </div>
                <div className="col-span-2">
                  <label className="label">Kompetensi Pelaksana</label>
                  <input className="input" value={sp.kompetensi||''} onChange={e=>setSp({...sp,kompetensi:e.target.value})} placeholder="(opsional)" />
                </div>
              </div>
              <ArrayField label="Dasar Hukum" value={sp.dasar_hukum} onChange={v=>setSp({...sp,dasar_hukum:v})} />
              <ArrayField label="Persyaratan" value={sp.persyaratan} onChange={v=>setSp({...sp,persyaratan:v})} />
              <ArrayField label="Prosedur" value={sp.prosedur} onChange={v=>setSp({...sp,prosedur:v})} />
            </div>
          )}
        </div>

        {err && <div className="mx-6 mb-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center gap-2"><AlertTriangle className="w-4 h-4" />{err}</div>}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-200">
          <button onClick={onClose} className="btn-ghost">Batal</button>
          <button onClick={submit} disabled={loading || !form.nama} className="btn-primary">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {isEdit ? 'Simpan Perubahan' : 'Tambah Layanan'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Modal Perangkat ────────────────────────────────────────────
function PerangkatModal({ pd, onClose, onSaved }: { pd: Perangkat|null; onClose:()=>void; onSaved:()=>void }) {
  const isEdit = !!pd
  const [form, setForm] = useState(pd ? { ...pd } : { ...emptyPd(), id: '' })
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  const setF = (k:string, v:unknown) => setForm(f => ({ ...f, [k]: v }))
  const slugify = (s:string) => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')

  const submit = async () => {
    setLoading(true); setErr('')
    const payload = isEdit ? form : { ...form, id: slugify(form.singkatan) || Date.now().toString() }
    const res = await fetch('/api/perangkat', { method: isEdit ? 'PUT' : 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) })
    if (res.ok) { onSaved() }
    else { const d = await res.json(); setErr(d.error || 'Gagal menyimpan'); setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="font-display font-semibold text-lg text-slate-900">{isEdit ? 'Edit Perangkat Daerah' : 'Tambah Perangkat Daerah'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5 text-slate-500" /></button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="label">Nama Lengkap *</label>
            <input className="input" value={form.nama} onChange={e=>setF('nama',e.target.value)} placeholder="Dinas Kependudukan dan Pencatatan Sipil" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Singkatan *</label>
              <input className="input" value={form.singkatan} onChange={e=>setF('singkatan',e.target.value)} placeholder="Disdukcapil" />
            </div>
            <div>
              <label className="label">Icon (Emoji)</label>
              <input className="input" value={form.icon} onChange={e=>setF('icon',e.target.value)} placeholder="👤" />
            </div>
          </div>
          <div>
            <label className="label">Deskripsi</label>
            <textarea className="input" rows={2} value={form.deskripsi} onChange={e=>setF('deskripsi',e.target.value)} placeholder="Tugas pokok dan fungsi perangkat daerah..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Warna Tema</label>
              <select className="input" value={form.warna} onChange={e=>setF('warna',e.target.value)}>
                {WARNA.map(w => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Urutan Tampil</label>
              <input type="number" className="input" value={form.urutan} onChange={e=>setF('urutan',+e.target.value)} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="aktif-pd" checked={form.aktif} onChange={e=>setF('aktif',e.target.checked)} className="w-4 h-4 accent-brand-600" />
            <label htmlFor="aktif-pd" className="text-sm text-slate-700">Aktif (tampil di halaman publik)</label>
          </div>
        </div>

        {err && <div className="mx-6 mb-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center gap-2"><AlertTriangle className="w-4 h-4" />{err}</div>}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-200">
          <button onClick={onClose} className="btn-ghost">Batal</button>
          <button onClick={submit} disabled={loading || !form.nama || !form.singkatan} className="btn-primary">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {isEdit ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Halaman Utama Admin ────────────────────────────────────────
export default function AdminPage() {
  const router = useRouter()
  const [perangkat, setPerangkat] = useState<Perangkat[]>([])
  const [layananMap, setLayananMap] = useState<Record<string, Layanan[]>>({})
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [pdModal, setPdModal] = useState<Perangkat|null|'new'>(null)
  const [lModal, setLModal] = useState<{ layanan: Layanan|null; pdId: string }|null>(null)
  const [delConfirm, setDelConfirm] = useState<{ type:'pd'|'layanan'; id:string; nama:string }|null>(null)
  const [toast, setToast] = useState('')

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const loadPerangkat = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/perangkat')
    if (res.status === 401) { router.push('/admin/login'); return }
    const data = await res.json()
    setPerangkat(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [router])

  const loadLayanan = async (pdId: string) => {
    const res = await fetch(`/api/layanan?perangkat_id=${pdId}`)
    if (res.ok) { const data = await res.json(); setLayananMap(m => ({ ...m, [pdId]: data })) }
  }

  useEffect(() => { loadPerangkat() }, [loadPerangkat])

  const toggleExpand = async (id: string) => {
    const s = new Set(expanded)
    if (s.has(id)) { s.delete(id) }
    else { s.add(id); if (!layananMap[id]) await loadLayanan(id) }
    setExpanded(s)
  }

  const logout = async () => {
    await fetch('/api/auth', { method: 'DELETE' })
    router.push('/admin/login')
  }

  const doDelete = async () => {
    if (!delConfirm) return
    const res = await fetch(delConfirm.type === 'pd' ? '/api/perangkat' : '/api/layanan', {
      method: 'DELETE', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ id: delConfirm.id })
    })
    if (res.ok) {
      setDelConfirm(null)
      if (delConfirm.type === 'pd') { await loadPerangkat(); showToast('Perangkat daerah dihapus') }
      else {
        const pdId = Object.keys(layananMap).find(k => layananMap[k].some(l => l.id === delConfirm.id))
        if (pdId) await loadLayanan(pdId)
        showToast('Layanan dihapus')
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-display font-bold text-sm">SP</span>
            </div>
            <div>
              <span className="font-display font-semibold text-slate-900 text-sm block leading-none">SP-Wiki Admin</span>
              <span className="text-xs text-slate-400 leading-none">Panel Pengelolaan Data</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" className="btn-ghost text-xs"><ExternalLink className="w-3.5 h-3.5" /><span className="hidden sm:inline">Lihat Publik</span></a>
            <button onClick={logout} className="btn-ghost text-xs text-red-500 hover:bg-red-50"><LogOut className="w-3.5 h-3.5" />Keluar</button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <p className="text-2xl font-display font-bold text-slate-900">{perangkat.length}</p>
            <p className="text-xs text-slate-400 mt-1">Perangkat Daerah</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <p className="text-2xl font-display font-bold text-slate-900">
              {perangkat.reduce((a,p) => a + (p.jenis_pelayanan?.[0] as any)?.count || 0, 0)}
            </p>
            <p className="text-xs text-slate-400 mt-1">Total Layanan</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center col-span-2 sm:col-span-1">
            <p className="text-2xl font-display font-bold text-slate-900">{perangkat.filter(p=>p.aktif).length}</p>
            <p className="text-xs text-slate-400 mt-1">OPD Aktif</p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-lg text-slate-900">Daftar Perangkat Daerah</h2>
          <button onClick={() => setPdModal('new')} className="btn-primary"><Plus className="w-4 h-4" />Tambah OPD</button>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center py-20 gap-3">
            <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
            <span className="text-sm text-slate-400">Memuat data...</span>
          </div>
        ) : (
          <div className="space-y-3">
            {perangkat.map(pd => (
              <div key={pd.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {/* Row OPD */}
                <div className="flex items-center gap-3 p-4">
                  <button onClick={() => toggleExpand(pd.id)} className="text-slate-400 hover:text-slate-600 transition-colors">
                    {expanded.has(pd.id) ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                  <span className="text-xl">{pd.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-slate-900 truncate">{pd.nama}</span>
                      <span className={clsx('badge text-xs', WARNA_CLS[pd.warna] || 'bg-slate-100 text-slate-600')}>{pd.singkatan}</span>
                      {!pd.aktif && <span className="badge bg-slate-100 text-slate-500 text-xs">Non-aktif</span>}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{pd.deskripsi}</p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button onClick={() => { toggleExpand(pd.id); setLModal({ layanan:null, pdId:pd.id }) }}
                      className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors" title="Tambah Layanan">
                      <Plus className="w-4 h-4" />
                    </button>
                    <button onClick={() => setPdModal(pd)} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Edit">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDelConfirm({ type:'pd', id:pd.id, nama:pd.nama })}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Layanan list */}
                {expanded.has(pd.id) && (
                  <div className="border-t border-slate-100 bg-slate-50">
                    {!layananMap[pd.id] ? (
                      <div className="py-4 text-center text-sm text-slate-400"><Loader2 className="w-4 h-4 animate-spin inline mr-2" />Memuat...</div>
                    ) : layananMap[pd.id].length === 0 ? (
                      <div className="py-4 px-6 text-sm text-slate-400">Belum ada layanan. <button onClick={() => setLModal({ layanan:null, pdId:pd.id })} className="text-brand-600 hover:underline">Tambah sekarang</button></div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {layananMap[pd.id].map(l => (
                          <div key={l.id} className="flex items-center gap-3 px-6 py-3">
                            <span className="text-base">{l.icon}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-slate-800 truncate">{l.nama}</p>
                              <div className="flex items-center gap-3 mt-0.5">
                                <span className="text-xs text-slate-400">{l.standar_pelayanan?.waktu || 'Waktu belum diisi'}</span>
                                <span className={clsx('text-xs', l.aktif ? 'text-emerald-600' : 'text-slate-400')}>{l.aktif ? '● Aktif' : '○ Non-aktif'}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <button onClick={() => setLModal({ layanan:l, pdId:pd.id })}
                                className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                              <button onClick={() => setDelConfirm({ type:'layanan', id:l.id, nama:l.nama })}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                        ))}
                        <div className="px-6 py-3">
                          <button onClick={() => setLModal({ layanan:null, pdId:pd.id })} className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
                            <Plus className="w-3.5 h-3.5" /> Tambah Layanan Baru
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal Perangkat */}
      {pdModal !== null && (
        <PerangkatModal
          pd={pdModal === 'new' ? null : pdModal}
          onClose={() => setPdModal(null)}
          onSaved={async () => { setPdModal(null); await loadPerangkat(); showToast(pdModal === 'new' ? 'Perangkat daerah ditambahkan!' : 'Perubahan disimpan!') }}
        />
      )}

      {/* Modal Layanan */}
      {lModal !== null && (
        <LayananModal
          layanan={lModal.layanan}
          pdId={lModal.pdId}
          onClose={() => setLModal(null)}
          onSaved={async () => { await loadLayanan(lModal.pdId); setLModal(null); showToast(lModal.layanan ? 'Layanan diperbarui!' : 'Layanan ditambahkan!') }}
        />
      )}

      {/* Konfirmasi hapus */}
      {delConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-red-600" /></div>
              <div>
                <h3 className="font-semibold text-slate-900">Konfirmasi Hapus</h3>
                <p className="text-xs text-slate-500">{delConfirm.type === 'pd' ? 'Perangkat Daerah' : 'Layanan'}</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-2">Hapus <span className="font-semibold">"{delConfirm.nama}"</span>?</p>
            {delConfirm.type === 'pd' && <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2 mb-4">⚠ Semua layanan di bawah OPD ini juga akan ikut terhapus.</p>}
            <div className="flex gap-3 mt-4">
              <button onClick={() => setDelConfirm(null)} className="btn-ghost flex-1 justify-center">Batal</button>
              <button onClick={doDelete} className="btn-danger flex-1 justify-center"><Trash2 className="w-4 h-4" />Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-sm px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-slide-up">
          <Check className="w-4 h-4 text-emerald-400" />{toast}
        </div>
      )}
    </div>
  )
}
