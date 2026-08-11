import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'
import callDeepSeek from '@/lib/deepseek-api'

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
    const { chapterId, count = 5 } = body

    if (!chapterId) {
      return NextResponse.json({ error: 'chapterId requis' }, { status: 400 })
    }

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

    const prompt = `Tu es un expert en pédagogie. Génère exactement ${count} flashcards utiles pour aider un élève à mémoriser le contenu du chapitre suivant.

Cours: ${chapter.VirtualCourse.title}
Chapitre: ${chapter.title}
Description du cours: ${chapter.VirtualCourse.description || 'Non fournie'}
Description du chapitre: ${chapter.description || 'Non fournie'}

Objectif: créer des flashcards pédagogiquement utiles, directement inspirées du contenu du cours et du chapitre.

Réponds UNIQUEMENT avec un JSON valide, sans texte avant ou après. Format:
{
  "flashcards": [
    {
      "front": "Question ou notion à mémoriser",
      "back": "Réponse claire et concise",
      "difficulty": 1,
      "tags": ["motclé1", "motclé2"]
    }
  ]
}

Règles:
- Les flashcards doivent être utiles, courtes et pédagogiques.
- Le recto doit être une question ou une notion à retenir.
- Le verso doit être une réponse claire et concise.
- difficulty doit être entre 1 et 5.
- Les tags doivent être courts, spécifiques et directement inspirés du titre du cours, de la description et du sujet du chapitre.
- Si le contenu traite d’un concept technique, utilise des tags comme définition, concept, méthode, règle, étape, exemple, vocabulaire, principe, processus, etc.
- Si le contenu est plus simple, préfère des tags comme rappel, idée principale, notion, exemple, définition.
- Attribue une difficulté adaptée :
  - 1 = notion simple ou rappel de base
  - 2 = compréhension simple
  - 3 = concept intermédiaire
  - 4 = application ou distinction subtile
  - 5 = maîtrise ou compréhension avancée
- Fais des éléments variés : définition, concept, rappel, exemple, règle importante, étape, comparaison, principe.
`

    const response = await callDeepSeek(prompt, { timeoutMs: 60000 })

    if (!response.parsed) {
      return NextResponse.json({ error: 'Erreur de parsing IA' }, { status: 500 })
    }

    let content = response.parsed.choices?.[0]?.message?.content || ''
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()

    let generated
    try {
      generated = JSON.parse(content)
    } catch (parseErr) {
      console.error('Erreur parsing JSON IA flashcards:', content)
      return NextResponse.json({ error: 'Format de réponse IA invalide', raw: content }, { status: 500 })
    }

    if (!generated.flashcards || !Array.isArray(generated.flashcards)) {
      return NextResponse.json({ error: 'Structure de réponse IA invalide', raw: generated }, { status: 500 })
    }

    return NextResponse.json({
      flashcards: generated.flashcards,
      message: `${generated.flashcards.length} flashcards générées avec succès`
    }, { status: 200 })
  } catch (err) {
    console.error('POST /api/virtual-flashcards/generate error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
