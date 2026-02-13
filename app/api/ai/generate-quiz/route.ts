import callDeepSeek from "@/lib/deepseek-api";

function extractJsonArray(text: string) {
  if (!text || typeof text !== 'string') return null;
  text = text.replace(/```\s*json\s*([\s\S]*?)```/gi, '$1');
  text = text.replace(/```([\s\S]*?)```/g, '$1');
  const arrayMatch = text.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    try { return JSON.parse(arrayMatch[0]); } catch { /* fallthrough */ }
  }
  try { const parsed = JSON.parse(text); if (Array.isArray(parsed)) return parsed; } catch {}
  return null;
}

export async function POST(req: Request) {
  const { courseTitle, chapterTitle, chapterDescription, classroomName, nbQuestions } = await req.json();

  // Determine number of questions (min 8, max 20).
  // If nbQuestions provided (positive number), clamp it.
  // Otherwise choose a random integer between 8 and 20 (inclusive).
  const requested = Number(nbQuestions);
  const qCount = requested > 0
    ? Math.min(20, Math.max(8, requested))
    : Math.floor(Math.random() * (20 - 8 + 1)) + 8;

  const prompt = `Génère un quiz pédagogique EXCELLENT en FRANÇAIS de ${qCount} questions basé sur le contenu suivant :

Cours: "${courseTitle}"
Classe: "${classroomName || "Niveau moyen"}"
Chapitre: "${chapterTitle}"
Contenu du chapitre: "${chapterDescription}"

CONTRAINTES STRICTES:
- Nombre total de questions: exactement ${qCount} (entre 8 et 20 minimum).
- Score de passage: 55% (inscrit dans les règles).
- Maximum 3 questions de type "texte" (réponse courte); reste QCM ou Vrai/Faux.
- IMPORTANT: Si le chapitre concerne les mathématiques, la physique, la chimie ou toute science exacte, **n'inclus AUCUNE question de type "texte"** — seuls QCM et Vrai/Faux sont autorisés (les élèves ne doivent pas taper des formules).
- Pour QCM: 4 options, 1 réponse correcte, distracteurs plausibles.
- Pour Vrai/Faux: réponse "Vrai" ou "Faux" uniquement.
- Pour texte: réponses courtes (phrase ou expression brève).
- Difficulté: moyen, adapté au niveau indiqué.

**FORMULES MATHÉMATIQUES/SCIENTIFIQUES (TRÈS IMPORTANT):**

Si le sujet contient des maths, physique, chimie ou science exacte:

1. **FORMAT OBLIGATOIRE POUR TOUTES FORMULES COMPLEXES:**
   - TOUTE formule complexe (fractions, intégrales, limites, systèmes, exposants, racines, symboles spéciaux) DOIT être wrapped dans: <span class="ql-formula" data-value="LATEX_VALIDE"></span>
   - PAS de LaTeX nu dans le texte. JAMAIS.
   - Exemples CORRECTS:
     * Fraction: <span class="ql-formula" data-value="\\\\frac{2}{3}"></span> times <span class="ql-formula" data-value="\\\\frac{9}{4}"></span>
     * Intégrale: <span class="ql-formula" data-value="\\\\int_{0}^{1} x^2 dx"></span>
     * Limite: <span class="ql-formula" data-value="\\\\lim_{x \\\\to \\\\infty}"></span>
     * Exposant: <span class="ql-formula" data-value="x^{2}"></span>
     * Racine: <span class="ql-formula" data-value="\\\\sqrt{a}"></span>
     * Symbole: <span class="ql-formula" data-value="\\\\times"></span> (multiplication)
   - Exemple INCORRECT à ÉVITER ABSOLUMENT:
     * ❌ "Le résultat est frac23 times frac94" (spaced letters)
     * ❌ "Calculer \\frac{2}{3}" (LaTeX non-wrapped)
     * ❌ "f r a c a t i o n" (spaced characters)

2. **FORMULES SIMPLES (HTML SUFFISANT):**
   - Indices/exposants simples: H<sub>2</sub>O, CO<sub>2</sub>, x<sup>2</sup>
   - Pas besoin de span KaTeX pour ceux-ci, juste <sup>/<sub>.

3. **VÉRIFICATION AVANT SORTIE:**
   - Relire CHAQUE formule complexe.
   - S'assurer ALL backslashes sont échappés (\\\\) en JSON.
   - S'assurer ZÉRO espacements inutiles ("frac" pas "f r a c").
   - S'assurer TOUT est wrapped dans <span class="ql-formula">.

**RÈGLES POUR PHYSIQUE/CHIMIE/MATHS:**
- Inclure les formules PERTINENTES dans questions si le contenu les utilise.
- Fournir explications claires: unités, symboles, contexte.
- Vérifier formules sont scientifiquement exactes et bien formées.

FORMAT JSON STRICTE (SORTIE UNIQUEMENT JSON, ZÉRO TEXTE ADDITIONNEL):
[
  {
    "type": "qcm",
    "text": "Question avec texte... (peuvent contenir HTML et spans KaTeX)",
    "options": ["Option 1 (HTML+formules OK)", "Option 2", "Option 3", "Option 4"],
    "answer": "Option 1",
    "explanation": "Brève explication (optional)"
  },
  {
    "type": "vrai-faux",
    "text": "Affirmation à valider... (HTML+formules OK)",
    "answer": "Vrai"
  },
  {
    "type": "texte",
    "text": "Question ouverte... (HTML+formules OK)",
    "answer": "Réponse attendue (brève)"
  }
]

IMPÉRATIFS FINAUX:
- JSON VALIDE UNIQUEMENT. Pas de commentaires, texte ou balise hors du JSON.
- ${qCount} questions exactement.
- Max 3 texte; reste QCM/Vrai-Faux.
- TOUTES formules complexes wrapped; ZÉRO espacements; ALL backslashes échappés en JSON.
- Respecte format et contraintes STRICTEMENT.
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

    // Post-process generated quiz: escape backslashes in LaTeX, enforce max 3 text questions and adjust count to qCount
    function normalizeText(s: any): string {
      if (typeof s !== 'string') return String(s || '');
      // 1) collapse whitespace
      s = s.replace(/\s+/g, ' ').trim();
      // 2) remove spaces right after a backslash (fix: "\\  frac" -> "\\frac")
      s = s.replace(/\\\s+/g, '\\');
      // 3) join long spaced-letter runs (sequences like "f r a c a t i o n")
      s = s.replace(/((?:\b[A-Za-z]\s+){3,}[A-Za-z]\b)/g, (m: string) => m.replace(/\s+/g, ''));
      return s;
    }

    function sanitizeAndFixQuiz(input: any[], targetCount: number, disallowText = false) {
      const arr = Array.isArray(input) ? input.map((q) => ({ ...q })) : [];
      let textCount = 0;

      for (const q of arr) {
        if (q.type === 'texte') textCount++;
        // Apply normalizeText only - JSON.parse has already un-escaped, JSON.stringify will re-escape
        if (q.text) q.text = normalizeText(q.text);
        if (Array.isArray(q.options)) q.options = q.options.map((o: any) => normalizeText(o));
        // normalize type
        if (!['qcm', 'vrai-faux', 'texte'].includes(q.type)) q.type = 'qcm';
      }

      // If disallowText (exact sciences), convert all texte to qcm
      if (disallowText && textCount > 0) {
        for (const q of arr) {
          if (q.type === 'texte') {
            q.type = 'qcm';
            q.options = q.options && q.options.length === 4 ? q.options : ['A', 'B', 'C', 'D'];
            q.answer = q.options[0];
            textCount--;
          }
        }
      }

      // reduce texte questions to max 3 (if still present)
      if (!disallowText && textCount > 3) {
        for (const q of arr) {
          if (textCount <= 3) break;
          if (q.type === 'texte') {
            q.type = 'qcm';
            q.options = q.options && q.options.length === 4 ? q.options : ['A', 'B', 'C', 'D'];
            q.answer = q.options[0];
            textCount--;
          }
        }
      }

      // adjust total count
      if (arr.length > targetCount) arr.length = targetCount;
      while (arr.length < targetCount) {
        arr.push({ type: 'qcm', text: `Question supplémentaire`, options: ['A', 'B', 'C', 'D'], answer: 'A' });
      }

      return arr;
    }

    // detect exact-science topics to disable text questions
    const combined = `${courseTitle || ''} ${chapterTitle || ''} ${chapterDescription || ''}`.toLowerCase();
    const isExactScience = /\b(math|maths|mathématiques|physique|chimie|science exacte|algèbre|géométrie|analyse|trigonométrie)\b/i.test(combined);
    quiz = sanitizeAndFixQuiz(quiz, qCount, isExactScience);

    return new Response(JSON.stringify({ quiz }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (e: any) {
    try {
      const fs = await import('fs');
      const log = `\n[${new Date().toISOString()}] generate-quiz handler error: ${String(e)}\nSTACK: ${e?.stack || 'no-stack'}\n`;
      fs.appendFileSync('gemini-debug.log', log);
    } catch {}
    // Fallback: generate a simple local quiz respecting constraints (count between 8-20, max 3 text)
    const fallbackQuiz: any[] = [];
    const count = qCount || 12;
    // ensure at most 3 text questions
    const maxText = 3;
    let textUsed = 0;
    for (let i = 0; i < count; i++) {
      // prefer QCM, sprinkle Vrai/Faux, and up to maxText texte
      let type: 'qcm' | 'vrai-faux' | 'texte';
      if (textUsed < maxText && (i % 5 === 4)) {
        type = 'texte';
        textUsed++;
      } else if (i % 2 === 0) {
        type = 'qcm';
      } else {
        type = 'vrai-faux';
      }

      if (type === 'qcm') {
        const options = ['A', 'B', 'C', 'D'].map((label, idx) => `${label}: Option ${idx + 1}`);
        fallbackQuiz.push({ type: 'qcm', text: `Question ${i + 1} sur ${chapterTitle}`, options, answer: 'A' });
      } else if (type === 'vrai-faux') {
        fallbackQuiz.push({ type: 'vrai-faux', text: `Question ${i + 1} (Vrai/Faux) sur ${chapterTitle}`, answer: 'Vrai' });
      } else {
        fallbackQuiz.push({ type: 'texte', text: `Question ${i + 1} (réponse courte) sur ${chapterTitle}`, answer: 'Réponse courte' });
      }
    }
    // ensure fallback also sanitized
    const finalFallback = (function(arr: any[]) {
      function esc(s: any){ return typeof s === 'string' ? s.replace(/\\/g, "\\\\") : s }
      return arr.map(q => ({ ...q, text: esc(q.text), options: Array.isArray(q.options) ? q.options.map(esc) : q.options }));
    })(fallbackQuiz);

    return new Response(JSON.stringify({ quiz: finalFallback }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
}
