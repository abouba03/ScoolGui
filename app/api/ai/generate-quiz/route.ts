import callDeepSeek from "@/lib/deepseek-api";

function extractJsonArray(text: string) {
  if (!text || typeof text !== 'string') return null;
  // remove code fences like ```json ... ``` or ``` ... ```
  text = text.replace(/```\s*json\s*([\s\S]*?)```/gi, '$1');
  text = text.replace(/```([\s\S]*?)```/g, '$1');
  // try to find a JSON array anywhere in the text
  const arrayMatch = text.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    try { return JSON.parse(arrayMatch[0]); } catch { /* fallthrough */ }
  }
  // try to parse whole text as JSON
  try { const parsed = JSON.parse(text); if (Array.isArray(parsed)) return parsed; } catch {}
  return null;
}

export async function POST(req: Request) {
  const { courseTitle, chapterTitle, chapterDescription, classroomName, nbQuestions } = await req.json();

  const prompt = `
Génère un quiz pédagogique de ${nbQuestions || 12} questions sur le chapitre suivant d'un cours.
Cours : "${courseTitle}"
Classe : "${classroomName || ""}"
Chapitre : "${chapterTitle}"
Description du chapitre : "${chapterDescription}"

Difficulté : moyen (ni trop facile, ni trop complexe). Adapte les formulations au niveau "moyen".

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
  // Ensure a medium difficulty quiz
  // Preferred difficulty: moyen (ni trop simple ni trop complexe)
  // Add an explicit hint so the model returns medium-level questions
  // This will guide the provider to generate content adapted to learners at a medium level.

  try {
    const result = await callDeepSeek(prompt);
    // obtain a raw text candidate
    let text: string;
    if (result && typeof result === 'object' && result.parsed && result.parsed.choices && result.parsed.choices[0]) {
      text = result.parsed.choices[0].message?.content || result.parsed.choices[0].message || result.raw || '';
    } else if (typeof result === 'string') {
      text = result;
    } else {
      text = result?.raw ?? JSON.stringify(result?.parsed ?? '');
    }

    // try to extract JSON array
    let quiz: any[] | null = extractJsonArray(text);
    if (!quiz) {
      // maybe the provider returned a JSON object with a top-level array in parsed
      if (result && result.parsed) {
        if (Array.isArray(result.parsed)) quiz = result.parsed;
        else if (Array.isArray(result.parsed?.choices)) {
          // attempt parse choices content
          const maybe = result.parsed.choices[0].message?.content || result.parsed.choices[0].message;
          quiz = extractJsonArray(typeof maybe === 'string' ? maybe : JSON.stringify(maybe));
        }
      }
    }

    if (!quiz) quiz = []; // fallback empty

    return new Response(JSON.stringify({ quiz }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (e: any) {
    try {
      const fs = await import('fs');
      const log = `\n[${new Date().toISOString()}] generate-quiz handler error: ${String(e)}\nSTACK: ${e?.stack || 'no-stack'}\n`;
      fs.appendFileSync('gemini-debug.log', log);
    } catch {}
    // Fallback: generate a simple local quiz so the UI can continue working
    const fallbackQuiz: any[] = [];
    const count = Number(nbQuestions) || 6;
    const types = ['qcm', 'vrai-faux', 'texte'];
    for (let i = 0; i < count; i++) {
      const type = types[i % types.length];
      if (type === 'qcm') {
        const options = ['A', 'B', 'C', 'D'].map((label, idx) => `${label}: Option ${idx + 1}`);
        fallbackQuiz.push({ type: 'qcm', text: `Question ${i + 1} sur ${chapterTitle}`, options, answer: 'A' });
      } else if (type === 'vrai-faux') {
        fallbackQuiz.push({ type: 'vrai-faux', text: `Question ${i + 1} (Vrai/Faux) sur ${chapterTitle}`, answer: 'Vrai' });
      } else {
        fallbackQuiz.push({ type: 'texte', text: `Question ${i + 1} (réponse courte) sur ${chapterTitle}`, answer: 'Réponse courte' });
      }
    }
    return new Response(JSON.stringify({ quiz: fallbackQuiz }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
}
