import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'

// POST /api/virtual-quiz/start - Démarrer un nouveau quiz (sélectionner 10 questions aléatoires)
export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const body = await req.json()
    const { chapterId, questionCount = 10 } = body

    if (!chapterId) {
      return NextResponse.json({ error: 'chapterId requis' }, { status: 400 })
    }

    // Obtenir l'utilisateur
    const user = await prisma.user.findUnique({
      where: { clerkId: userId }
    })

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 })
    }

    // Vérifier que le chapitre existe
    const chapter = await prisma.virtualCourseChapter.findUnique({
      where: { id: chapterId },
      include: {
        VirtualCourse: {
          select: { title: true }
        }
      }
    })

    if (!chapter) {
      return NextResponse.json({ error: 'Chapitre introuvable' }, { status: 404 })
    }

    // Obtenir toutes les questions actives du chapitre
    const allQuestions = await prisma.virtualCourseQuestion.findMany({
      where: { 
        chapterId, 
        isActive: true 
      },
      select: {
        id: true,
        type: true,
        question: true,
        options: true,
        points: true,
        position: true
      }
    })

    if (allQuestions.length === 0) {
      return NextResponse.json({ 
        error: 'Aucune question disponible pour ce chapitre' 
      }, { status: 400 })
    }

    // Mélanger les questions et en sélectionner le nombre demandé
    const shuffled = allQuestions.sort(() => 0.5 - Math.random())
    const selectedQuestions = shuffled.slice(0, Math.min(questionCount, allQuestions.length))
    
    // Calculer le total des points
    const totalPoints = selectedQuestions.reduce((sum, q) => sum + q.points, 0)

    // Créer une tentative de quiz
    const attempt = await prisma.virtualCourseQuizAttempt.create({
      data: {
        userId: user.id,
        chapterId,
        totalPoints
      }
    })

    return NextResponse.json({
      attemptId: attempt.id,
      chapterTitle: chapter.title,
      courseTitle: chapter.VirtualCourse.title,
      questions: selectedQuestions,
      totalQuestions: selectedQuestions.length,
      totalPoints,
      availableQuestions: allQuestions.length
    }, { status: 200 })
  } catch (err) {
    console.error('POST /api/virtual-quiz/start error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
