import callDeepSeek from "@/lib/deepseek-api";
import type { PrismaClient } from "@prisma/client";

type QuizSource = {
  courseTitle: string;
  courseDescription?: string | null;
  courseContent?: unknown;
  chapterTitle: string;
  chapterDescription?: string | null;
  slideContent?: unknown;
};

type GeneratedQuestion = {
  type: "QCM" | "TRUE_FALSE" | "TEXT";
  question: string;
  options: string[] | null;
  correctAnswer: string;
  explanation: string;
  points: number;
};

function cleanJson(text: string) {
  const withoutFence = text.replace(/```(?:json)?/gi, "").replace(/```/g, "").trim();
  const objectStart = withoutFence.indexOf("{");
  const objectEnd = withoutFence.lastIndexOf("}");
  if (objectStart < 0 || objectEnd <= objectStart) return null;
  return JSON.parse(withoutFence.slice(objectStart, objectEnd + 1));
}

function serializeSource(source: QuizSource) {
  return JSON.stringify(
    {
      cours: {
        titre: source.courseTitle,
        description: source.courseDescription || "",
        contenu: source.courseContent || null,
      },
      chapitre: {
        titre: source.chapterTitle,
        description: source.chapterDescription || "",
        slides: source.slideContent || null,
      },
    },
    null,
    2
  ).slice(0, 18000);
}

function normalizeQuestion(question: any): GeneratedQuestion | null {
  const normalizedType = String(question?.type || "").toUpperCase();
  if (!["QCM", "TRUE_FALSE", "TEXT"].includes(normalizedType)) return null;
  const type = normalizedType as GeneratedQuestion["type"];

  const text = typeof question.question === "string" ? question.question.trim() : "";
  const correctAnswer = typeof question.correctAnswer === "string" ? question.correctAnswer.trim() : "";
  if (!text || !correctAnswer) return null;

  const options = type === "QCM" && Array.isArray(question.options)
    ? question.options.filter((option: unknown) => typeof option === "string").map((option: string) => option.trim()).filter(Boolean)
    : type === "TRUE_FALSE"
      ? ["Vrai", "Faux"]
      : null;

  if (type === "QCM" && (!options || options.length !== 4 || !options.includes(correctAnswer))) return null;
  if (type === "TRUE_FALSE" && !["Vrai", "Faux"].includes(correctAnswer)) return null;

  return {
    type,
    question: text,
    options,
    correctAnswer,
    explanation: typeof question.explanation === "string" ? question.explanation.trim() : "",
    points: type === "TEXT" ? 2 : 1,
  };
}

export async function generateAndStoreChapterQuiz(
  prisma: PrismaClient,
  chapterId: string,
  source: QuizSource
) {
  const sourceText = serializeSource(source);
  const meaningfulSource = `${source.chapterTitle} ${source.chapterDescription || ""} ${source.courseDescription || ""} ${source.slideContent ? JSON.stringify(source.slideContent) : ""}`.trim();

  if (meaningfulSource.length < 80) {
    throw new Error("Ce chapitre ne contient pas encore assez de contenu pour générer un quiz fiable.");
  }

  const isExactScience = /math|mathématique|algèbre|géométrie|physique|chimie|science exacte|trigonométrie|arithmétique/i.test(sourceText);
  const allowedTypes = isExactScience ? "QCM et TRUE_FALSE uniquement" : "QCM, TRUE_FALSE et au maximum 2 TEXT";

  const prompt = `Tu es un concepteur de quiz scolaire rigoureux.
Tu dois créer exactement 10 questions UNIQUEMENT à partir de la source fournie.

RÈGLES ABSOLUES:
- N'utilise aucune connaissance extérieure à la source.
- Chaque question doit tester une information, une définition, une relation ou une méthode explicitement présente dans la source.
- Si une information n'est pas dans la source, ne l'invente pas et ne pose pas la question.
- ${allowedTypes}.
- QCM: exactement 4 options, une seule correcte, et correctAnswer doit être exactement une des options.
- TRUE_FALSE: options doit être ["Vrai", "Faux"] et correctAnswer doit être "Vrai" ou "Faux".
- TEXT: réponse courte, évaluable avec la source, sans demander une longue rédaction.
- Niveau adapté au chapitre. Pas de pièges ambigus.
- Retourne uniquement un JSON valide.

SOURCE AUTORISÉE:
${sourceText}

FORMAT EXACT:
{"questions":[{"type":"QCM|TRUE_FALSE|TEXT","question":"...","options":["..."],"correctAnswer":"...","explanation":"..."}]}`;

  const response = await callDeepSeek(prompt, { timeoutMs: 60000 });
  const content = response?.parsed?.choices?.[0]?.message?.content;
  if (typeof content !== "string") throw new Error("Le générateur de quiz n'a pas retourné de réponse exploitable.");

  const parsed = cleanJson(content);
  const questions = Array.isArray(parsed?.questions)
    ? parsed.questions.map(normalizeQuestion).filter(Boolean) as GeneratedQuestion[]
    : [];

  if (questions.length < 5) {
    throw new Error("Le quiz généré ne contient pas assez de questions fiables.");
  }

  const selected = questions.slice(0, 10);
  return prisma.$transaction(
    selected.map((question, index) =>
      prisma.virtualCourseQuestion.create({
        data: {
          chapterId,
          type: question.type,
          question: question.question,
          options: question.options ?? undefined,
          correctAnswer: question.correctAnswer,
          explanation: question.explanation || null,
          points: question.points,
          position: index,
          isActive: true,
        },
      })
    )
  );
}
