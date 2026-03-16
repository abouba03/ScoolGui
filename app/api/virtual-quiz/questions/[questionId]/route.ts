import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'

// GET /api/virtual-quiz/questions/:id - Obtenir une question
export async function GET(
  _req: Request,
  { params }: { params: { questionId: string } }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const question = await prisma.virtualCourseQuestion.findUnique({
      where: { id: params.questionId }
    })

    if (!question) {
      return NextResponse.json({ error: 'Question introuvable' }, { status: 404 })
    }

    return NextResponse.json(question, { status: 200 })
  } catch (err) {
    console.error('GET /api/virtual-quiz/questions/[questionId] error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// PATCH /api/virtual-quiz/questions/:id - Modifier une question
export async function PATCH(
  req: Request,
  { params }: { params: { questionId: string } }
) {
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
    const { type, question, options, correctAnswer, explanation, points, position, isActive } = body

    const updatedQuestion = await prisma.virtualCourseQuestion.update({
      where: { id: params.questionId },
      data: {
        ...(type !== undefined && { type }),
        ...(question !== undefined && { question }),
        ...(options !== undefined && { options }),
        ...(correctAnswer !== undefined && { correctAnswer }),
        ...(explanation !== undefined && { explanation }),
        ...(points !== undefined && { points }),
        ...(position !== undefined && { position }),
        ...(isActive !== undefined && { isActive })
      }
    })

    return NextResponse.json(updatedQuestion, { status: 200 })
  } catch (err) {
    console.error('PATCH /api/virtual-quiz/questions/[questionId] error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// DELETE /api/virtual-quiz/questions/:id - Supprimer une question
export async function DELETE(
  _req: Request,
  { params }: { params: { questionId: string } }
) {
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

    await prisma.virtualCourseQuestion.delete({
      where: { id: params.questionId }
    })

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (err) {
    console.error('DELETE /api/virtual-quiz/questions/[questionId] error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
