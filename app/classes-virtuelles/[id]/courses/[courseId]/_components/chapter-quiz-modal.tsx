"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, CheckCircle, XCircle, Sparkles, RefreshCcw } from "lucide-react";

const MIN_SCORE = 5; // Score minimum requis pour déverrouiller le chapitre suivant

export function ChapterQuizModal({
  open,
  onOpenChange,
  chapter,
  courseTitle,
  classroomName,
  onQuizSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapter: any;
  courseTitle: string;
  classroomName?: string;
  onQuizSuccess?: () => void;
}) {
  const [quiz, setQuiz] = useState<any>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<any>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [feedback, setFeedback] = useState<string>("");

  // Génération du quiz via API Gemini
  async function handleGenerateQuiz() {
    setLoadingQuiz(true);
    setQuizError(null);
    setQuiz(null);
    setAnswers({});
    setSubmitted(false);
    setScore(null);
    setSlideIdx(0);
    setFeedback("");
    try {
      const res = await fetch("/api/ai/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseTitle: courseTitle ?? "",
          chapterTitle: chapter.title,
          chapterDescription: chapter.description ?? "",
          classroomName: classroomName ?? "",
          nbQuestions: 12,
        }),
      });
      if (!res.ok) throw new Error("Erreur lors de la génération du quiz");
      const data = await res.json();
      setQuiz(data.quiz);
    } catch (e: any) {
      setQuizError(e.message || "Erreur lors de la génération du quiz");
    }
    setLoadingQuiz(false);
  }

  function handleChange(qIdx: number, value: string) {
    setAnswers((prev: any) => ({ ...prev, [qIdx]: value }));
  }

  // Modifie handleSubmitQuiz pour ne PAS avancer le slideIdx, il reste sur le slide feedback
  async function handleSubmitQuiz() {
    if (!quiz) return;
    let correct = 0;
    quiz.forEach((q: any, idx: number) => {
      const userAnswer = (answers[idx] ?? "").trim().toLowerCase();
      const expected = (q.answer ?? "").trim().toLowerCase();
      if (q.type === "qcm" || q.type === "vrai-faux") {
        if (userAnswer === expected) correct++;
      } else if (q.type === "texte") {
        if (userAnswer && expected && userAnswer.includes(expected)) correct++;
      }
    });
    const percent = Math.round((correct / quiz.length) * 100);
    setScore(percent);
    setSubmitted(true);

    // Appel à Gemini pour obtenir un feedback/conseil personnalisé
    try {
      const res = await fetch("/api/ai/generate-quiz-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseTitle,
          chapterTitle: chapter.title,
          chapterDescription: chapter.description ?? "",
          classroomName: classroomName ?? "",
          score: percent,
          answers,
          quiz,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setFeedback(data.feedback || "");
      }
    } catch {
      setFeedback("");
    }

    if (percent >= MIN_SCORE && onQuizSuccess) {
      await onQuizSuccess();
    }
    // Ne pas changer slideIdx ici, il doit déjà être quiz.length (slide feedback)
  }

  function handleNext() {
    if (quiz && slideIdx < quiz.length) setSlideIdx(slideIdx + 1);
  }
  function handlePrev() {
    if (slideIdx > 0) setSlideIdx(slideIdx - 1);
  }

  async function handleRetry() {
    await handleGenerateQuiz(); // Génère un nouveau quiz différent
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`
          max-w-2xl w-full border-none rounded-2xl shadow-2xl
          bg-white/80 dark:bg-background/80 backdrop-blur-xl
          ring-1 ring-primary/10 dark:ring-secondary/20 overflow-hidden
          p-0
        `}
        style={{
          boxShadow: "0 8px 32px 0 rgba(31,38,135,0.15)",
        }}
      >
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-xl font-bold text-primary dark:text-white drop-shadow-sm flex items-center gap-2">
            Quiz IA - {chapter.title}
          </DialogTitle>
        </DialogHeader>
        <div className="py-2 px-6">
          {!quiz && (
            <Button
              onClick={handleGenerateQuiz}
              disabled={loadingQuiz}
              className="w-full bg-gradient-to-r from-primary/90 to-secondary/90 text-white font-bold shadow-md"
            >
              {loadingQuiz ? "Génération du quiz..." : "Générer le quiz"}
            </Button>
          )}
          {quizError && (
            <div className="text-destructive mt-2 text-sm">{quizError}</div>
          )}
          {quiz && (
            <form
              className="mt-4 bg-muted/20 rounded-lg p-4 flex flex-col items-center justify-center min-h-[320px] relative"
              onSubmit={e => {
                e.preventDefault();
                // Sur la dernière question, on ne soumet que si la réponse est présente
                if (
                  slideIdx === quiz.length - 1 &&
                  (answers[slideIdx] !== undefined && answers[slideIdx] !== "")
                ) {
                  setSlideIdx(quiz.length); // Passe au slide feedback
                  handleSubmitQuiz();
                }
              }}
              style={{
                boxShadow: "0 4px 24px 0 rgba(31,38,135,0.08)",
                minHeight: 320,
              }}
            >
              {/* Slide navigation */}
              <div className="flex items-center justify-between w-full mb-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handlePrev}
                  disabled={slideIdx === 0 || (submitted && slideIdx === quiz.length)}
                  className="rounded-full"
                  aria-label="Précédent"
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <span className="text-sm font-semibold text-primary ">
                  {slideIdx < quiz.length
                    ? `Question ${slideIdx + 1} / ${quiz.length}`
                    : "Résultat"}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleNext}
                  disabled={
                    slideIdx === quiz.length - 1 ||
                    (slideIdx === quiz.length) ||
                    (submitted && slideIdx === quiz.length)
                  }
                  className="rounded-full"
                  aria-label="Suivant"
                >
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </div>
              {/* Slide content */}
              {slideIdx < quiz.length && (
                <div className="w-full flex flex-col items-center justify-center">
                  <div className="w-full max-w-xl bg-white/90 dark:bg-zinc-900/80 rounded-xl shadow-lg p-6 mb-2 border border-primary/10 dark:border-secondary/20">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="font-medium text-primary ">
                        {quiz[slideIdx].type?.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-lg font-semibold mb-4 text-primary dark:text-white text-center">
                      {quiz[slideIdx].text}
                    </div>
                    {quiz[slideIdx].type === "qcm" && (
                      <ul className="flex flex-col gap-2">
                        {quiz[slideIdx].options?.map((opt: string, idx: number) => (
                          <li key={idx}>
                            <label
                              className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition cursor-pointer
                                ${answers[slideIdx] === opt
                                  ? "border-primary bg-primary/10 font-bold"
                                  : "border-muted-foreground/20 bg-muted/40"}
                                text-primary dark:text-white
                              `}
                            >
                              <input
                                type="radio"
                                name={`qcm-${slideIdx}`}
                                value={opt}
                                checked={answers[slideIdx] === opt}
                                onChange={() => handleChange(slideIdx, opt)}
                                disabled={submitted}
                                className="accent-primary"
                              />
                              <span className="text-base text-primary dark:text-white">{opt}</span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    )}
                    {quiz[slideIdx].type === "vrai-faux" && (
                      <ul className="flex gap-4 justify-center">
                        {["Vrai", "Faux"].map((opt) => (
                          <li key={opt}>
                            <label
                              className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition cursor-pointer
                                ${answers[slideIdx] === opt
                                  ? "border-primary bg-primary/10 font-bold"
                                  : "border-muted-foreground/20 bg-muted/40"}
                                text-primary dark:text-white
                              `}
                            >
                              <input
                                type="radio"
                                name={`vf-${slideIdx}`}
                                value={opt}
                                checked={answers[slideIdx] === opt}
                                onChange={() => handleChange(slideIdx, opt)}
                                disabled={submitted}
                                className="accent-primary"
                              />
                              <span className="text-base text-primary dark:text-white">{opt}</span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    )}
                    {quiz[slideIdx].type === "texte" && (
                      <input
                        type="text"
                        className="border rounded px-3 py-2 mt-2 w-full bg-muted/40 text-primary dark:text-white"
                        placeholder="Votre réponse"
                        value={answers[slideIdx] || ""}
                        onChange={e => handleChange(slideIdx, e.target.value)}
                        disabled={submitted}
                      />
                    )}
                  </div>
                </div>
              )}
              {/* Feedback/result slide */}
              {slideIdx === quiz.length && submitted && (
                <div className="w-full flex flex-col items-center justify-center">
                  <div className="w-full max-w-xl bg-gradient-to-br from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 rounded-xl shadow-lg p-8 border border-primary/10 dark:border-secondary/20 flex flex-col items-center">
                    {score !== null && score >= MIN_SCORE ? (
                      <>
                        <CheckCircle className="h-12 w-12 text-green-600 mb-3" />
                        <div className="text-3xl font-bold text-green-700 mb-2">Bravo !</div>
                        <div className="text-lg font-semibold mb-2 text-primary dark:text-secondary">
                          Vous avez réussi le quiz 🎉
                        </div>
                        <div className="text-2xl font-bold mb-2">
                          Score : <span className="text-green-700">{score}%</span>
                        </div>
                        {feedback && (
                          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 mt-2 text-green-800 dark:text-green-200 text-base text-center shadow">
                            <Sparkles className="inline-block mr-2 text-green-400" />
                            {feedback}
                          </div>
                        )}
                        <div className="text-base text-muted-foreground mb-4 text-center">
                          Le chapitre suivant est maintenant débloqué.
                        </div>
                        <Button
                          className="mt-4 px-8 py-2 rounded-full bg-gradient-to-r from-primary/90 to-secondary/90 text-white font-bold shadow-md"
                          type="button"
                          onClick={() => onOpenChange(false)}
                        >
                          Terminer
                        </Button>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-12 w-12 text-destructive mb-3" />
                        <div className="text-2xl font-bold text-destructive mb-2">Score insuffisant</div>
                        <div className="text-lg font-semibold mb-2 text-primary dark:text-secondary">
                          Vous devez obtenir au moins {MIN_SCORE}% pour débloquer le chapitre suivant.
                        </div>
                        <div className="text-2xl font-bold mb-2">
                          Score : <span className="text-destructive">{score ?? 0}%</span>
                        </div>
                        {feedback && (
                          <div className="bg-destructive/10 rounded-lg p-4 mt-2 text-destructive text-base text-center shadow">
                            <Sparkles className="inline-block mr-2 text-destructive" />
                            {feedback}
                          </div>
                        )}
                        <Button
                          onClick={handleRetry}
                          className="mt-4 flex items-center gap-2"
                          type="button"
                        >
                          <RefreshCcw className="h-5 w-5" />
                          Refaire un nouveau quiz
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              )}
              {/* Slide navigation (again for mobile) */}
              <div className="flex items-center justify-between w-full mt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handlePrev}
                  disabled={slideIdx === 0 || (submitted && slideIdx === quiz.length)}
                  className="rounded-full"
                  aria-label="Précédent"
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                {/* Affiche le bouton "Soumettre" ou "Terminer" uniquement sur la dernière question, sinon "Suivant" */}
                {!submitted && (
                  slideIdx === quiz.length - 1 ? (
                    <Button
                      type="submit"
                      className="rounded-full px-8 py-2 bg-gradient-to-r from-primary/90 to-secondary/90 text-white font-bold shadow-md"
                      disabled={answers[slideIdx] === undefined || answers[slideIdx] === ""}
                    >
                      Terminer
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      className="rounded-full px-8 py-2 bg-gradient-to-r from-primary/90 to-secondary/90 text-white font-bold shadow-md"
                      onClick={handleNext}
                      disabled={answers[slideIdx] === undefined || answers[slideIdx] === ""}
                    >
                      Suivant
                    </Button>
                  )
                )}
                {submitted && slideIdx === quiz.length && (
                  <span className="text-lg font-bold text-primary dark:text-secondary"></span>
                )}
              </div>
            </form>
          )}
        </div>
        
      </DialogContent>
    </Dialog>
  );
}
