import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'

export async function GET(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const chapterId = searchParams.get('chapterId')

    if (!chapterId) {
      return NextResponse.json({ error: 'chapterId requis' }, { status: 400 })
    }

    const flashcards = await prisma.virtualCourseFlashcard.findMany({
      where: { chapterId, isActive: true },
      orderBy: { position: 'asc' },
    })

    return NextResponse.json(flashcards, { status: 200 })
  } catch (err) {
    console.error('GET /api/virtual-flashcards error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(req: Request) {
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

    const body = await req.json()
    const { chapterId, front, back, difficulty, tags } = body

    if (!chapterId || !front || !back) {
      return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 })
    }

    const chapter = await prisma.virtualCourseChapter.findUnique({ where: { id: chapterId } })
    if (!chapter) {
      return NextResponse.json({ error: 'Chapitre introuvable' }, { status: 404 })
    }

    const lastCard = await prisma.virtualCourseFlashcard.findFirst({
      where: { chapterId },
      orderBy: { position: 'desc' }
    })

    const normalizedTags = Array.isArray(tags)
      ? tags.map((tag: string) => tag.trim()).filter(Boolean)
      : typeof tags === 'string'
        ? tags.split(',').map((tag: string) => tag.trim()).filter(Boolean)
        : [];

    const normalizeText = (value: string) =>
      value
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

    const existingFlashcards = await prisma.virtualCourseFlashcard.findMany({
      where: { chapterId, isActive: true },
      select: { front: true, back: true }
    });

    const isDuplicate = existingFlashcards.some((existing) => {
      const normalizedFront = normalizeText(front);
      const normalizedBack = normalizeText(back);
      const existingFront = normalizeText(existing.front);
      const existingBack = normalizeText(existing.back);

      return (existingFront && existingFront === normalizedFront) || (existingBack && existingBack === normalizedBack);
    });

    if (isDuplicate) {
      return NextResponse.json({ error: 'Cette flashcard existe déjà' }, { status: 409 });
    }

    const flashcard = await prisma.virtualCourseFlashcard.create({
      data: {
        chapterId,
        front,
        back,
        difficulty: difficulty || 1,
        tags: normalizedTags,
        position: lastCard ? lastCard.position + 1 : 0,
      }
    })

    return NextResponse.json(flashcard, { status: 201 })
  } catch (err) {
    console.error('POST /api/virtual-flashcards error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
