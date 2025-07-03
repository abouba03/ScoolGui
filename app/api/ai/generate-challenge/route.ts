import { NextResponse } from "next/server";

const GEMINI_API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL!;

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

  const response = await fetch(GEMINI_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: geminiPrompt }] }]
    }),
  });

  const data = await response.json();
  // Gemini retourne la réponse dans data.candidates[0].content.parts[0].text
  let text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

  // Nettoyage éventuel (Gemini peut renvoyer du texte avant/après le JSON)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return NextResponse.json({ error: "Format Gemini invalide" }, { status: 500 });
  }

  let challenge;
  try {
    challenge = JSON.parse(jsonMatch[0]);
  } catch {
    return NextResponse.json({ error: "Erreur de parsing JSON Gemini" }, { status: 500 });
  }

  return NextResponse.json(challenge);
}