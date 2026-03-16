import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'

// GET /api/virtual-quiz/questions?chapterId=xxx - Liste des questions d'un chapitre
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

    const questions = await prisma.virtualCourseQuestion.findMany({
      where: { chapterId, isActive: true },
      orderBy: { position: 'asc' },
    })

    return NextResponse.json(questions, { status: 200 })
  } catch (err) {
    console.error('GET /api/virtual-quiz/questions error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST /api/virtual-quiz/questions - Créer une question (admin)
export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    // Vérifier que l'utilisateur est admin ou teacher
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { role: true }
    })

    if (!user || !['ADMIN', 'TEACHER'].includes(user.role || '')) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const body = await req.json()
    const { chapterId, type, question, options, correctAnswer, explanation, points } = body

    if (!chapterId || !type || !question || !correctAnswer) {
      return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 })
    }

    // Vérifier que le chapitre existe
    const chapter = await prisma.virtualCourseChapter.findUnique({
      where: { id: chapterId }
    })

    if (!chapter) {
      return NextResponse.json({ error: 'Chapitre introuvable' }, { status: 404 })
    }

    // Obtenir la position suivante
    const lastQuestion = await prisma.virtualCourseQuestion.findFirst({
      where: { chapterId },
      orderBy: { position: 'desc' }
    })

    const newQuestion = await prisma.virtualCourseQuestion.create({
      data: {
        chapterId,
        type,
        question,
        options: options || null,
        correctAnswer,
        explanation: explanation || null,
        points: points || 1,
        position: lastQuestion ? lastQuestion.position + 1 : 0
      }
    })

    return NextResponse.json(newQuestion, { status: 201 })
  } catch (err) {
    console.error('POST /api/virtual-quiz/questions error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
