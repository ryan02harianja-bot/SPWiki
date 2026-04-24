import { NextRequest, NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase'
import { isAdmin } from '@/lib/admin-auth'

function guard() {
  if (!isAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  return null
}

export async function GET(req: NextRequest) {
  const perangkatId = req.nextUrl.searchParams.get('perangkat_id')
  const db = adminClient()
  let q = db.from('jenis_pelayanan').select('*, standar_pelayanan(*)').order('urutan')
  if (perangkatId) q = q.eq('perangkat_id', perangkatId)
  const { data, error } = await q
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const g = guard(); if (g) return g
  const body = await req.json()
  const { standar, ...layanan } = body
  const db = adminClient()

  // Insert layanan
  const { data: lData, error: lErr } = await db.from('jenis_pelayanan').insert(layanan).select().single()
  if (lErr) return NextResponse.json({ error: lErr.message }, { status: 500 })

  // Insert standar
  if (standar) {
    const { error: sErr } = await db.from('standar_pelayanan').insert({ ...standar, layanan_id: lData.id })
    if (sErr) return NextResponse.json({ error: sErr.message }, { status: 500 })
  }

  return NextResponse.json(lData)
}

export async function PUT(req: NextRequest) {
  const g = guard(); if (g) return g
  const body = await req.json()
  const { id, standar, ...layanan } = body
  const db = adminClient()

  // Update layanan
  const { error: lErr } = await db.from('jenis_pelayanan').update(layanan).eq('id', id)
  if (lErr) return NextResponse.json({ error: lErr.message }, { status: 500 })

  // Upsert standar
  if (standar) {
    const { error: sErr } = await db.from('standar_pelayanan')
      .upsert({ ...standar, layanan_id: id }, { onConflict: 'layanan_id' })
    if (sErr) return NextResponse.json({ error: sErr.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const g = guard(); if (g) return g
  const { id } = await req.json()
  const db = adminClient()
  const { error } = await db.from('jenis_pelayanan').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
