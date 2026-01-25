import callDeepSeek from "@/lib/deepseek-api";

export async function POST(req: Request) {
  const { prompt, nbQuestions = 5 } = await req.json();

  // Prompt Gemini pour générer un challenge structuré
  const geminiPrompt = `
Génère un challenge pédagogique pour une classe virtuelle selon ces consignes :
${prompt}
Le challenge doit contenir exactement ${nbQuestions} questions, de type QCM, vrai/faux ou réponse texte, de façon aléatoire.
Pour chaque question QCM, donne 4 options et la bonne réponse.
Pour chaque question vrai/faux, donne la bonne réponse ("vrai" ou "faux").
Pour chaque question texte, donne la réponse attendue.
Retourne un objet JSON strictement au format suivant :
{
  "title": "...",
  "description": "...",
  "questions": [
    {
      "type": "qcm" | "vrai-faux" | "texte",
      "text": "...",
      "options": ["A", "B", "C", "D"], // seulement pour QCM
      "answer": "..." // la bonne réponse
    }
    // ...
  ]
}
`;

  let text = "";
  try {
    const result = await callDeepSeek(geminiPrompt);
    if (result && result.parsed && result.parsed.choices && result.parsed.choices[0]) {
      text = result.parsed.choices[0].message?.content || result.parsed.choices[0].message || result.raw || JSON.stringify(result.parsed);
    } else if (typeof result === 'string') {
      text = result;
    } else {
      text = result?.raw ?? JSON.stringify(result?.parsed ?? '');
    }
  } catch (e: any) {
    try { const fs = await import('fs'); fs.appendFileSync('gemini-debug.log', `\n[${new Date().toISOString()}] generate-challenge error: ${String(e)}\n`); } catch {}
    return new Response(JSON.stringify({ error: "DeepSeek error" }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }

  // Nettoyage éventuel (Gemini peut renvoyer du texte avant/après le JSON)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return new Response(JSON.stringify({ error: "Format DeepSeek invalide" }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }

  let challenge;
  try {
    challenge = JSON.parse(jsonMatch[0]);
  } catch {
    return new Response(JSON.stringify({ error: "Erreur de parsing JSON DeepSeek" }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }

  return new Response(JSON.stringify(challenge), { status: 200, headers: { 'Content-Type': 'application/json' } });
}