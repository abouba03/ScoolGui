import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL as string;

export async function POST(req: NextRequest) {
  const { courseTitle, chapterTitle, chapterDescription, classroomName, nbQuestions } = await req.json();

  const prompt = `
Génère un quiz pédagogique de ${nbQuestions || 12} questions sur le chapitre suivant d'un cours.
Cours : "${courseTitle}"
Classe : "${classroomName || ""}"
Chapitre : "${chapterTitle}"
Description du chapitre : "${chapterDescription}"

Le quiz doit contenir un mélange de :
- QCM (questions à choix multiples, 4 options, 1 bonne réponse)
- Vrai/Faux
- Questions à réponse texte courte

Le niveau et la difficulté doivent correspondre à la classe "${classroomName || ""}".

Format de réponse JSON :
[
  { "type": "qcm", "text": "...", "options": ["A", "B", "C", "D"], "answer": "A" },
  { "type": "vrai-faux", "text": "...", "answer": "Vrai" },
  { "type": "texte", "text": "...", "answer": "..." }
]
`;

  // Appel Gemini API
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
    return NextResponse.json({ error: "Erreur Gemini" }, { status: 500 });
  }

  const geminiData = await geminiRes.json();

  // Extraction du texte généré
  const text =
    geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ||
    geminiData?.candidates?.[0]?.content?.text ||
    "";

  // Extraction du quiz JSON depuis le texte généré
  let quiz: any[] = [];
  try {
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");
    if (start !== -1 && end !== -1 && end > start) {
      const jsonStr = text.substring(start, end + 1);
      quiz = JSON.parse(jsonStr);
    } else {
      quiz = [];
    }
  } catch {
    quiz = [];
  }

  return NextResponse.json({ quiz });
}
