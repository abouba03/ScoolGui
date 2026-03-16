import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'
import callDeepSeek from '@/lib/deepseek-api'

interface SubmittedAnswer {
  questionId: string
  userAnswer: string
}

// POST /api/virtual-quiz/submit - Soumettre et corriger le quiz
export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const body = await req.json()
    const { attemptId, answers, timeTaken } = body as { 
      attemptId: string
      answers: SubmittedAnswer[]
      timeTaken?: number
    }

    if (!attemptId || !answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: 'Données invalides' }, { status: 400 })
    }

    // Vérifier que la tentative existe et appartient à l'utilisateur
    const user = await prisma.user.findUnique({
      where: { clerkId: userId }
    })

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 })
    }

    const attempt = await prisma.virtualCourseQuizAttempt.findUnique({
      where: { id: attemptId },
      include: {
        chapter: {
          select: { title: true }
        }
      }
    })

    if (!attempt) {
      return NextResponse.json({ error: 'Tentative introuvable' }, { status: 404 })
    }

    if (attempt.userId !== user.id) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    if (attempt.completedAt) {
      return NextResponse.json({ error: 'Quiz déjà soumis' }, { status: 400 })
    }

    // Obtenir les questions avec leurs réponses correctes
    const questionIds = answers.map(a => a.questionId)
    const questions = await prisma.virtualCourseQuestion.findMany({
      where: { id: { in: questionIds } }
    })

    const questionsMap = new Map(questions.map(q => [q.id, q]))

    // Séparer les questions texte des autres
    const textQuestions: { question: any; userAnswer: string }[] = []
    const autoGradedResults: { questionId: string; isCorrect: boolean; score: number; points: number }[] = []

    for (const answer of answers) {
      const question = questionsMap.get(answer.questionId)
      if (!question) continue

      if (question.type === 'TEXT') {
        textQuestions.push({ question, userAnswer: answer.userAnswer })
      } else {
        // QCM et TRUE_FALSE - correction automatique
        const isCorrect = answer.userAnswer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase()
        autoGradedResults.push({
          questionId: question.id,
          isCorrect,
          score: isCorrect ? 100 : 0,
          points: question.points
        })
      }
    }

    // Corriger les questions texte avec l'IA
    const aiGradedResults: { questionId: string; isCorrect: boolean | null; score: number; aiExplanation: string; points: number }[] = []

    if (textQuestions.length > 0) {
      for (const { question, userAnswer } of textQuestions) {
        const prompt = `Tu es un correcteur de quiz. Évalue la réponse de l'étudiant.

Question: ${question.question}

Réponse attendue (référence): ${question.correctAnswer}

Réponse de l'étudiant: ${userAnswer}

${question.explanation ? `Points clés à évaluer: ${question.explanation}` : ''}

IMPORTANT: Réponds UNIQUEMENT avec un JSON valide:
{
  "score": <nombre entre 0 et 100>,
  "feedback": "<explication détaillée de la note attribuée, avec les points forts et les améliorations possibles>"
}

Critères de notation:
- 90-100: Réponse excellente, couvre tous les points essentiels
- 70-89: Bonne réponse, quelques éléments manquants
- 50-69: Réponse correcte mais incomplète
- 30-49: Réponse partiellement correcte
- 0-29: Réponse incorrecte ou hors sujet
`
        try {
          const response = await callDeepSeek(prompt, { timeoutMs: 30000 })
          let content = response.parsed?.choices?.[0]?.message?.content || ''
          content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
          
          const evaluation = JSON.parse(content)
          aiGradedResults.push({
            questionId: question.id,
            isCorrect: evaluation.score >= 50 ? true : evaluation.score >= 30 ? null : false,
            score: evaluation.score,
            aiExplanation: evaluation.feedback,
            points: question.points
          })
        } catch (err) {
          console.error('Erreur correction IA:', err)
          // En cas d'erreur IA, donner un score par défaut
          aiGradedResults.push({
            questionId: question.id,
            isCorrect: null,
            score: 50,
            aiExplanation: 'Erreur lors de l\'évaluation automatique. Score par défaut attribué.',
            points: question.points
          })
        }
      }
    }

    // Calculer le score total
    let totalScore = 0
    let maxScore = 0

    for (const result of autoGradedResults) {
      totalScore += (result.score / 100) * result.points
      maxScore += result.points
    }

    for (const result of aiGradedResults) {
      totalScore += (result.score / 100) * result.points
      maxScore += result.points
    }

    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0

    // Sauvegarder les réponses
    const answerRecords = []
    
    for (const answer of answers) {
      const autoResult = autoGradedResults.find(r => r.questionId === answer.questionId)
      const aiResult = aiGradedResults.find(r => r.questionId === answer.questionId)
      
      answerRecords.push({
        attemptId,
        questionId: answer.questionId,
        userAnswer: answer.userAnswer,
        isCorrect: autoResult?.isCorrect ?? aiResult?.isCorrect ?? null,
        scoreAwarded: autoResult?.score ?? aiResult?.score ?? 0,
        aiExplanation: aiResult?.aiExplanation ?? null
      })
    }

    await prisma.virtualCourseQuizAnswer.createMany({
      data: answerRecords
    })

    // Mettre à jour la tentative
    const updatedAttempt = await prisma.virtualCourseQuizAttempt.update({
      where: { id: attemptId },
      data: {
        score: totalScore,
        percentage,
        timeTaken: timeTaken ?? null,
        completedAt: new Date()
      }
    })

    // Préparer les résultats détaillés
    const detailedResults = answers.map(answer => {
      const question = questionsMap.get(answer.questionId)
      const autoResult = autoGradedResults.find(r => r.questionId === answer.questionId)
      const aiResult = aiGradedResults.find(r => r.questionId === answer.questionId)
      
      return {
        questionId: answer.questionId,
        question: question?.question,
        type: question?.type,
        userAnswer: answer.userAnswer,
        correctAnswer: question?.correctAnswer,
        explanation: question?.explanation,
        isCorrect: autoResult?.isCorrect ?? aiResult?.isCorrect,
        score: autoResult?.score ?? aiResult?.score ?? 0,
        aiExplanation: aiResult?.aiExplanation
      }
    })

    return NextResponse.json({
      success: true,
      attemptId: updatedAttempt.id,
      score: totalScore,
      maxScore,
      percentage: Math.round(percentage * 100) / 100,
      timeTaken: updatedAttempt.timeTaken,
      results: detailedResults
    }, { status: 200 })
  } catch (err) {
    console.error('POST /api/virtual-quiz/submit error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
