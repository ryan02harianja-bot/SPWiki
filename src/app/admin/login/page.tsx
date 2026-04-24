'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, Loader2, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const router = useRouter()

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setErr('')
    const res = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) })
    if (res.ok) { router.push('/admin') }
    else { setErr('Password salah. Coba lagi.'); setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-brand-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-white font-display font-bold">SP</span>
          </div>
          <h1 className="font-display font-semibold text-2xl text-slate-900">Admin SP-Wiki</h1>
          <p className="text-sm text-slate-500 mt-1">Masuk untuk mengelola data standar pelayanan</p>
        </div>

        <form onSubmit={login} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div>
            <label className="label">Password Admin</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type={show ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)}
                className="input pl-9 pr-10" placeholder="Masukkan password" required />
              <button type="button" onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {err && <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{err}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Masuk ke Panel Admin'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-4">
          <a href="/" className="hover:text-slate-600 transition-colors">← Kembali ke halaman publik</a>
        </p>
      </div>
    </div>
  )
}
