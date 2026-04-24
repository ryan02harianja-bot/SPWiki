import { NextRequest, NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase'
import { isAdmin } from '@/lib/admin-auth'

function guard() {
  if (!isAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  return null
}

export async function GET() {
  const db = adminClient()
  const { data, error } = await db.from('perangkat_daerah').select('*, jenis_pelayanan(count)').order('urutan')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const g = guard(); if (g) return g
  const body = await req.json()
  const db = adminClient()
  const { data, error } = await db.from('perangkat_daerah').insert(body).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function PUT(req: NextRequest) {
  const g = guard(); if (g) return g
  const body = await req.json()
  const { id, ...rest } = body
  const db = adminClient()
  const { data, error } = await db.from('perangkat_daerah').update(rest).eq('id', id).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(req: NextRequest) {
  const g = guard(); if (g) return g
  const { id } = await req.json()
  const db = adminClient()
  const { error } = await db.from('perangkat_daerah').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
