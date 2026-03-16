import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'

// GET /api/virtual-quiz/history?chapterId=xxx - Historique des quiz d'un utilisateur
export async function GET(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const chapterId = searchParams.get('chapterId')
    const limit = parseInt(searchParams.get('limit') || '10')

    // Obtenir l'utilisateur
    const user = await prisma.user.findUnique({
      where: { clerkId: userId }
    })

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 })
    }

    // Construire la requête
    const whereClause: any = {
      userId: user.id,
      completedAt: { not: null }
    }

    if (chapterId) {
      whereClause.chapterId = chapterId
    }

    // Obtenir l'historique des tentatives
    const attempts = await prisma.virtualCourseQuizAttempt.findMany({
      where: whereClause,
      include: {
        chapter: {
          select: {
            id: true,
            title: true,
            VirtualCourse: {
              select: {
                id: true,
                title: true
              }
            }
          }
        },
        answers: {
          include: {
            question: {
              select: {
                id: true,
                type: true,
                question: true,
                correctAnswer: true,
                explanation: true
              }
            }
          }
        }
      },
      orderBy: { completedAt: 'desc' },
      take: limit
    })

    // Calculer les statistiques
    const stats = {
      totalAttempts: attempts.length,
      averageScore: attempts.length > 0 
        ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length * 100) / 100
        : 0,
      bestScore: attempts.length > 0 
        ? Math.max(...attempts.map(a => a.percentage))
        : 0,
      totalTimeTaken: attempts.reduce((sum, a) => sum + (a.timeTaken || 0), 0)
    }

    // Formater les résultats
    const formattedAttempts = attempts.map(attempt => ({
      id: attempt.id,
      chapterId: attempt.chapterId,
      chapterTitle: attempt.chapter.title,
      courseId: attempt.chapter.VirtualCourse.id,
      courseTitle: attempt.chapter.VirtualCourse.title,
      score: attempt.score,
      totalPoints: attempt.totalPoints,
      percentage: Math.round(attempt.percentage * 100) / 100,
      timeTaken: attempt.timeTaken,
      completedAt: attempt.completedAt,
      answersCount: attempt.answers.length,
      correctAnswers: attempt.answers.filter(a => a.isCorrect === true).length,
      details: attempt.answers.map(answer => ({
        questionId: answer.questionId,
        question: answer.question.question,
        type: answer.question.type,
        userAnswer: answer.userAnswer,
        correctAnswer: answer.question.correctAnswer,
        isCorrect: answer.isCorrect,
        scoreAwarded: answer.scoreAwarded,
        aiExplanation: answer.aiExplanation,
        explanation: answer.question.explanation
      }))
    }))

    return NextResponse.json({
      history: formattedAttempts,
      stats
    }, { status: 200 })
  } catch (err) {
    console.error('GET /api/virtual-quiz/history error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
