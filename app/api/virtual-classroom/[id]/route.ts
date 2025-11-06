import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'

// GET /api/virtual-classroom/:id -> { name }
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    const classroom = await prisma.virtualClassroom.findUnique({ where: { id }, select: { name: true } })
    if (!classroom) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    return NextResponse.json({ name: classroom.name }, { status: 200 })
  } catch (err) {
    console.error('api/virtual-classroom/[id] error', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
