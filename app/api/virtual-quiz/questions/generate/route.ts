import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'
import callDeepSeek from '@/lib/deepseek-api'

// POST /api/virtual-quiz/questions/generate - Générer des questions via IA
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
    const { chapterId, count = 5, types = ['QCM', 'TRUE_FALSE', 'TEXT'] } = body

    if (!chapterId) {
      return NextResponse.json({ error: 'chapterId requis' }, { status: 400 })
    }

    // Obtenir les infos du chapitre
    const chapter = await prisma.virtualCourseChapter.findUnique({
      where: { id: chapterId },
      include: {
        VirtualCourse: {
          select: { title: true, description: true }
        }
      }
    })

    if (!chapter) {
      return NextResponse.json({ error: 'Chapitre introuvable' }, { status: 404 })
    }

    const prompt = `Tu es un expert en création de quiz éducatifs. Génère exactement ${count} questions pour un quiz sur le chapitre suivant:

Cours: ${chapter.VirtualCourse.title}
Chapitre: ${chapter.title}
Description: ${chapter.description || 'Non fournie'}

Types de questions à inclure: ${types.join(', ')}

IMPORTANT: Réponds UNIQUEMENT avec un JSON valide, sans texte avant ou après. Le format doit être:
{
  "questions": [
    {
      "type": "QCM",
      "question": "Quelle est la bonne réponse?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A",
      "explanation": "Explication de pourquoi c'est la bonne réponse",
      "points": 1
    },
    {
      "type": "TRUE_FALSE",
      "question": "Le ciel est bleu. Vrai ou Faux?",
      "options": ["Vrai", "Faux"],
      "correctAnswer": "Vrai",
      "explanation": "Le ciel apparaît bleu à cause de la diffusion de Rayleigh",
      "points": 1
    },
    {
      "type": "TEXT",
      "question": "Expliquez le concept de...",
      "options": null,
      "correctAnswer": "Réponse attendue détaillée qui servira de référence pour l'évaluation",
      "explanation": "Points clés à évaluer: point 1, point 2, point 3",
      "points": 2
    }
  ]
}

Règles:
- Pour QCM: 4 options, une seule correcte
- Pour TRUE_FALSE: options = ["Vrai", "Faux"]
- Pour TEXT: options = null, correctAnswer = réponse de référence détaillée
- Les questions doivent être variées et couvrir différents aspects du chapitre
- Niveau adapté à des étudiants
`

    const response = await callDeepSeek(prompt, { timeoutMs: 60000 })
    
    if (!response.parsed) {
      return NextResponse.json({ error: 'Erreur de parsing IA' }, { status: 500 })
    }

    // Extraire le contenu de la réponse
    let content = response.parsed.choices?.[0]?.message?.content || ''
    
    // Nettoyer le JSON si nécessaire (enlever les ```json ... ```)
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    
    let generatedQuestions
    try {
      generatedQuestions = JSON.parse(content)
    } catch (parseErr) {
      console.error('Erreur parsing JSON IA:', content)
      return NextResponse.json({ 
        error: 'Format de réponse IA invalide',
        raw: content 
      }, { status: 500 })
    }

    if (!generatedQuestions.questions || !Array.isArray(generatedQuestions.questions)) {
      return NextResponse.json({ 
        error: 'Structure de réponse IA invalide',
        raw: generatedQuestions 
      }, { status: 500 })
    }

    return NextResponse.json({
      questions: generatedQuestions.questions,
      message: `${generatedQuestions.questions.length} questions générées avec succès`
    }, { status: 200 })
  } catch (err) {
    console.error('POST /api/virtual-quiz/questions/generate error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
