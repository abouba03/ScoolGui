import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'

export async function GET() {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const user = await prisma.user.findUnique({ where: { clerkId: userId }, select: { id: true } })
    if (!user) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 })

    const progressEntries = await prisma.virtualCourseFlashcardProgress.findMany({
      where: { userId: user.id },
      include: { flashcard: true },
      orderBy: { updatedAt: 'desc' },
    })

    const favorites = progressEntries.filter((entry) => entry.isFavorite)
    const toReview = progressEntries.filter((entry) => entry.collectionStatus === 'review')
    const known = progressEntries.filter((entry) => entry.collectionStatus === 'known')

    return NextResponse.json({ favorites, toReview, known }, { status: 200 })
  } catch (error) {
    console.error('GET /api/virtual-flashcards/progress error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const user = await prisma.user.findUnique({ where: { clerkId: userId }, select: { id: true } })
    if (!user) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 })

    const body = await req.json()
    const { flashcardId, isFavorite, lastResult, collectionStatus } = body

    if (!flashcardId) {
      return NextResponse.json({ error: 'flashcardId requis' }, { status: 400 })
    }

    const existing = await prisma.virtualCourseFlashcardProgress.findUnique({
      where: { userId_flashcardId: { userId: user.id, flashcardId } },
    })

    const resolvedCollectionStatus = collectionStatus ?? (lastResult === 'forgot' ? 'review' : lastResult === 'remembered' ? 'known' : existing?.collectionStatus ?? 'none')

    const data = {
      isFavorite: isFavorite ?? existing?.isFavorite ?? false,
      collectionStatus: resolvedCollectionStatus,
      lastResult: lastResult ?? existing?.lastResult ?? 'none',
      reviewCount: (existing?.reviewCount ?? 0) + 1,
      nextReviewAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      lastReviewedAt: new Date(),
    }

    const progress = existing
      ? await prisma.virtualCourseFlashcardProgress.update({
          where: { id: existing.id },
          data,
        })
      : await prisma.virtualCourseFlashcardProgress.create({
          data: {
            userId: user.id,
            flashcardId,
            ...data,
          },
        })

    return NextResponse.json(progress, { status: 200 })
  } catch (error) {
    console.error('POST /api/virtual-flashcards/progress error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
