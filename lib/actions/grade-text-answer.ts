import { callDeepSeek } from "@/lib/deepseek-api";

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip accents
    .replace(/[^\p{L}\p{N}\s]/gu, "") // strip punctuation
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

// Loose fallback used when the AI grader is unavailable
function fallbackIsAcceptable(studentAnswer: string, expectedAnswer: string) {
  const a = normalize(studentAnswer);
  const b = normalize(expectedAnswer);
  if (!a) return false;
  if (a === b) return true;
  if (b.length > 3 && (a.includes(b) || b.includes(a))) return true;
  return false;
}

/**
 * Grades a free-text answer like a teacher would: tolerant of phrasing,
 * synonyms, accents and minor spelling differences, but strict on meaning.
 */
export async function gradeTextAnswer(
  question: string,
  expectedAnswer: string,
  studentAnswer: string
): Promise<boolean> {
  const trimmedStudentAnswer = (studentAnswer || "").trim();
  if (!trimmedStudentAnswer) return false;

  // Exact/near-exact match: skip the AI call entirely
  if (normalize(trimmedStudentAnswer) === normalize(expectedAnswer)) return true;

  try {
    const prompt = `Tu es un professeur qui corrige la réponse d'un élève à une question de cours.

Question : "${question}"
Réponse attendue : "${expectedAnswer}"
Réponse de l'élève : "${trimmedStudentAnswer}"

Consignes :
- Accepte la réponse si elle est correcte sur le fond, même si la formulation, l'orthographe ou les accents diffèrent de la réponse attendue.
- Refuse la réponse si elle est fausse, hors sujet, vide ou incomplète sur le fond.
- Réponds STRICTEMENT avec un seul mot en majuscules : OUI ou NON. Aucune explication.`;

    const result = await callDeepSeek(prompt, { timeoutMs: 12000 });
    const content: string | undefined = result?.parsed?.choices?.[0]?.message?.content;
    if (!content) return fallbackIsAcceptable(trimmedStudentAnswer, expectedAnswer);

    const normalizedReply = content.trim().toUpperCase();
    if (normalizedReply.includes("OUI")) return true;
    if (normalizedReply.includes("NON")) return false;

    return fallbackIsAcceptable(trimmedStudentAnswer, expectedAnswer);
  } catch (error) {
    console.error("[gradeTextAnswer] DeepSeek grading failed, using fallback:", error);
    return fallbackIsAcceptable(trimmedStudentAnswer, expectedAnswer);
  }
}
