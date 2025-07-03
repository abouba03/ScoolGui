import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL as string;

export async function POST(req: NextRequest) {
  const { courseTitle, chapterTitle, chapterDescription, score, answers, quiz } = await req.json();

  const prompt = `
Tu es un coach pédagogique bienveillant. L'élève vient de terminer un quiz sur le chapitre "${chapterTitle}" du cours "${courseTitle}".
Voici la description du chapitre : ${chapterDescription}
Voici son score : ${score}%
Voici ses réponses : ${JSON.stringify(answers)}
Voici le quiz : ${JSON.stringify(quiz)}

Donne-lui un feedback personnalisé pour l'aider à progresser, avec des conseils concrets pour s'améliorer sur ce chapitre. Sois positif, motivant, et professionnel. Ne donne pas les bonnes réponses, mais oriente-le sur les points à retravailler si besoin. Réponds en 3-5 lignes maximum.
`;

  const geminiRes = await fetch(GEMINI_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ]
    }),
  });

  if (!geminiRes.ok) {
    return NextResponse.json({ feedback: "Impossible d'obtenir un feedback pour le moment." }, { status: 500 });
  }

  const geminiData = await geminiRes.json();
  const text =
    geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ||
    geminiData?.candidates?.[0]?.content?.text ||
    "";

  return NextResponse.json({ feedback: text.trim() });
}
