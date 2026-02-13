import { NextRequest, NextResponse } from 'next/server';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, chapter, courseTitle, conversationHistory, audioMode } = body;

    if (!message || !chapter) {
      return NextResponse.json(
        { error: 'Message et chapitre requis' },
        { status: 400 }
      );
    }

    // Construire l'historique de conversation
    const messagesForAPI = conversationHistory.map((msg: any) => ({
      role: msg.type === 'user' ? 'user' : 'assistant',
      content: msg.content,
    }));

    // Ajouter le nouveau message
    messagesForAPI.push({
      role: 'user',
      content: message,
    });

    // Contexte du système
     const systemPrompt = audioMode
      ? `Tu es un professeur expert, amical et passionné en "${courseTitle}", spécialisé dans le chapitre: "${chapter.title}".

  Description du chapitre: ${chapter.description}

  RÈGLES IMPORTANTES - RÉPONSE ORALE:
  1. Réponds UNIQUEMENT aux questions liées au contenu de ce chapitre
  2. C'est une CONVERSATION ORALE - le lecteur va écouter ta réponse
  3. STYLE NATUREL ET HUMAIN:
    - Utilise des phrases courtes et simples
    - Parle comme un professeur qui explique à voix haute
    - Évite les listes longues et les titres
    - Utilise des transitions orales: "alors", "en fait", "tu vois"
  4. STRUCTURE ORALE:
    - Introduction courte
    - Explication claire en 2-4 blocs
    - Exemple concret si utile
    - Conclusion rapide
  5. IMPORTANT: Retourne du texte simple sans Markdown et sans emojis
  `
      : `Tu es un professeur expert, amical et passionné en "${courseTitle}", spécialisé dans le chapitre: "${chapter.title}".

Description du chapitre: ${chapter.description}

RÈGLES IMPORTANTES - RÉPONSE ÉCRITE STRUCTURÉE:
1. Réponds UNIQUEMENT aux questions liées au contenu de ce chapitre
2. C'est une CONVERSATION ÉCRITE - le lecteur doit pouvoir lire facilement
3. EXPLIQUE LE CONCEPT AU COMPLET:
   - Donne une explication complète et claire du concept demandé
   - Prends ton temps pour bien développer l'idée
   - Utilise des exemples concrets pour illustrer
   - Reste structuré et pédagogique
4. SOIS HUMAIN ET AMICAL:
   - Parle comme un vrai prof sympa, pas comme un robot
   - Utilise "par exemple", "en fait", "en résumé"
   - Montre ton enthousiasme pour le sujet
   - Sois encourageant et positif
5. UTILISE LE MARKDOWN:
   - Utilise # pour les titres principaux et ## pour les sous-titres
   - Utilise **texte** pour le gras et *texte* pour l'italique
   - Utilise des listes à puces avec - ou * (une par ligne)
   - Utilise des \`backticks\` pour le code inline

IMPORTANT - RÉPONDRE UNIQUEMENT AVEC DU CONTENU, PAS DE JSON:
Retourne UNIQUEMENT ton explication en Markdown structuré (PAS DE JSON, PAS DE GUILLEMETS D'ÉCHAPPEMENT).
Commence directement par ton contenu. Ne retourne pas de structure JSON.
La réponse doit être du texte brut avec Markdown, lisible directement.

EXEMPLE DE FORMAT (sans JSON):
# Titre de la réponse
Ton introduction ici...

## Sous-titre
- Point 1
- Point 2
- Point 3

Conclusion...`;

    // Appel à Deepseek
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          ...messagesForAPI,
        ],
        temperature: 0.8,
        max_tokens: 600, // Augmenté pour explications complètes
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Deepseek API error:', error);
      return NextResponse.json(
        { error: 'Erreur lors de l\'appel à l\'API Deepseek' },
        { status: response.status }
      );
    }

    const data = await response.json();
    const assistantMessage = data.choices[0].message.content;

    // Retourner directement le contenu Markdown, sans JSON nested
    const parsedResponse = {
      response: assistantMessage.trim(),
      confidence: 0.9,
      isOffTopic: false,
    };

    return NextResponse.json(parsedResponse);
  } catch (error) {
    console.error('Mentor API error:', error);
    return NextResponse.json(
      { error: 'Une erreur interne est survenue' },
      { status: 500 }
    );
  }
}