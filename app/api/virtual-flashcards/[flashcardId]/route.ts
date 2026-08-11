import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'

export async function PATCH(req: Request, { params }: { params: Promise<{ flashcardId: string }> }) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { role: true }
    })

    if (!user || !['ADMIN', 'TEACHER'].includes(user.role || '')) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const { flashcardId } = await params
    const body = await req.json()

    const normalizedTags = Array.isArray(body.tags)
      ? body.tags.map((tag: string) => tag.trim()).filter(Boolean)
      : typeof body.tags === 'string'
        ? body.tags.split(',').map((tag: string) => tag.trim()).filter(Boolean)
        : [];

    const flashcard = await prisma.virtualCourseFlashcard.update({
      where: { id: flashcardId },
      data: {
        front: body.front,
        back: body.back,
        difficulty: body.difficulty,
        tags: normalizedTags,
      }
    })

    return NextResponse.json(flashcard, { status: 200 })
  } catch (err) {
    console.error('PATCH /api/virtual-flashcards/[flashcardId] error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ flashcardId: string }> }) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { role: true }
    })

    if (!user || !['ADMIN', 'TEACHER'].includes(user.role || '')) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const { flashcardId } = await params

    await prisma.virtualCourseFlashcard.delete({ where: { id: flashcardId } })

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (err) {
    console.error('DELETE /api/virtual-flashcards/[flashcardId] error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
