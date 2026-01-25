import callDeepSeek from "@/lib/deepseek-api";

export async function POST(req: Request) {
  const { courseTitle, chapterTitle, chapterDescription, score, answers, quiz } = await req.json();
  // Build a grading prompt asking the model to evaluate each answer and return structured JSON.
  const prompt = `Tu es un évaluateur pédagogique précis. Je fournis un quiz (questions de type qcm, vrai-faux ou texte) ainsi que les réponses de l'élève et tu dois :
1) Pour chaque question, indiquer si la réponse est correcte (true/false), la bonne réponse attendue (field: expected), la note partielle (0-1), et un court commentaire explicatif (1-2 phrases) expliquant pourquoi la réponse est correcte ou incorrecte et comment s'améliorer.
2) Calculer le score global en pourcentage (field: score).
3) Donner un feedback global clair, objectif et constructif en 2-4 phrases (field: feedback).

Règles additionnelles:
- Pour chaque question incorrecte, ajoute un champ "actionable" contenant 1-2 actions concrètes et immédiates que l'élève peut faire pour s'améliorer (ex: revoir X, pratiquer exercice Y, relire la définition Z).
- Sois objectif, factuel et bienveillant. Évite les jugements et les phrases vagues.
- Limite chaque explication par question à maximum 2 phrases et garde un ton encourageant.

FORMAT STRICT DE SORTIE: Tu dois répondre UNIQUEMENT en JSON valide sans texte additionnel, exactement au format suivant :
{
  "results": [
    { "index": 0, "type": "qcm|vrai-faux|texte", "question": "...", "studentAnswer": "...", "expected": "...", "correct": true|false, "score": 1|0|0.5, "explanation": "..." },
    ...
  ],
  "score": 85,
  "feedback": "..."
}

DONNÉES:
Quiz: ${JSON.stringify(quiz)}
Réponses de l'élève: ${JSON.stringify(answers)}

Règles d'évaluation:
- Pour QCM: la bonne réponse correspond au champ \"answer\" fourni dans la question.
- Pour Vrai/Faux: accepte variantes \"vrai\",\"true\" et \"faux\",\"false\" (insensible à la casse).
- Pour Texte: sois tolérant: accepte les synonymes et variantes orthographiques; si la réponse contient la réponse attendue ou un synonyme proche, attribue 1; si partiellement correct, donne 0.5 et explique.
- Pour chaque explication, sois concis et oriente l'élève sur la correction.

Retourne seulement le JSON demandé.`;

  try {
    const result = await callDeepSeek(prompt);

    // extract assistant text from chat-style response if present
    let text = '';
    if (result && typeof result === 'object' && result.parsed && Array.isArray(result.parsed.choices) && result.parsed.choices[0]) {
      const choice = result.parsed.choices[0];
      text = (choice.message && (choice.message.content ?? choice.message)) || result.raw || '';
    } else if (typeof result === 'string') {
      text = result;
    } else {
      text = result?.raw ?? JSON.stringify(result?.parsed ?? '');
    }

    // strip code fences and extract JSON
    const cleaned = String(text).replace(/```\s*json\s*([\s\S]*?)```/gi, '$1').replace(/```([\s\S]*?)```/g, '$1').trim();
    let parsedJson: any = null;
    try {
      parsedJson = JSON.parse(cleaned);
    } catch (e) {
      // try to extract first JSON object
      const objMatch = cleaned.match(/\{[\s\S]*\}/);
      if (objMatch) {
        try { parsedJson = JSON.parse(objMatch[0]); } catch {}
      }
    }

    if (parsedJson && parsedJson.results) {
      return new Response(JSON.stringify(parsedJson), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // fallback: return raw feedback text if parsing failed
    return new Response(JSON.stringify({ results: [], score: null, feedback: String(text).trim() }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (e: any) {
    try { const fs = await import('fs'); fs.appendFileSync('gemini-debug.log', `\n[${new Date().toISOString()}] generate-quiz-feedback error: ${String(e)}\n`); } catch {}
    return new Response(JSON.stringify({ results: [], score: null, feedback: 'Impossible d\'obtenir un feedback pour le moment.' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
