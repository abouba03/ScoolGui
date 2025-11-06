"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import QuizResults from "./quiz-results";
// Inline lightweight icon components to avoid requiring 'lucide-react' package
const Icon = ({ children, className = "h-5 w-5", ...props }: any) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {children}
  </svg>
);

const ArrowLeft = (props: any) => (
  <Icon {...props}>
    <path d="M15 18l-6-6 6-6" />
  </Icon>
);
const ArrowRight = (props: any) => (
  <Icon {...props}>
    <path d="M9 6l6 6-6 6" />
  </Icon>
);
const CheckCircle = (props: any) => (
  <Icon {...props}>
    <path d="M9 12l2 2 4-4" />
    <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </Icon>
);
const XCircle = (props: any) => (
  <Icon {...props}>
    <path d="M15 9l-6 6M9 9l6 6" />
    <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </Icon>
);

const RefreshCcw = (props: any) => (
  <Icon {...props}>
    <path d="M21 12a9 9 0 10-3.5 7.07L21 12z" />
    <path d="M21 3v6h-6" />
  </Icon>
);

const MIN_SCORE = 75; // Score minimum requis pour déverrouiller le chapitre suivant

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
  const [gradingResults, setGradingResults] = useState<any[] | null>(null);
  const [gradingLoading, setGradingLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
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

    // Call the grading endpoint which returns structured JSON: { results: [...], score, feedback }
    setGradingLoading(true);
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
        // If the endpoint returned structured results, use them. Otherwise fallback to previous simple feedback.
        if (data && Array.isArray(data.results)) {
          setGradingResults(data.results);
          setScore(typeof data.score === "number" ? data.score : percent);
          setFeedback(typeof data.feedback === "string" ? data.feedback : "");
        } else if (data && typeof data.feedback === "string") {
          setFeedback(data.feedback);
          setGradingResults(null);
        } else {
          setFeedback("");
          setGradingResults(null);
        }
      } else {
        // non-OK status: try to parse JSON body for message, else fallback
        try {
          const err = await res.json();
          setFeedback(err?.message || "Impossible d'obtenir un feedback pour le moment.");
        } catch {
          setFeedback("Impossible d'obtenir un feedback pour le moment.");
        }
        setGradingResults(null);
      }
    } catch (err) {
      setFeedback("");
      setGradingResults(null);
    } finally {
      setGradingLoading(false);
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

  // Small inline loading overlay component displayed while gradingLoading is true
  const LoadingOverlay = ({ message = "Correction en cours... Patientez" }: { message?: string }) => (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="flex items-center gap-4 bg-white/95 dark:bg-zinc-900/95 rounded-xl p-4 shadow-lg">
        <svg className="animate-spin h-8 w-8 text-primary" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
        </svg>
        <div className="text-sm font-medium text-primary dark:text-white">{message}</div>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={
          // Make dialog use 90% of viewport width on all devices and limit height to 90% of viewport
          `w-[90vw] max-w-none max-h-[90vh] border-none rounded-2xl shadow-2xl
          bg-white/90 dark:bg-background/90 backdrop-blur-xl
          ring-1 ring-primary/10 dark:ring-secondary/20 overflow-y-auto p-4 sm:p-5 md:p-6`
        }
        style={{
          boxShadow: "0 8px 32px 0 rgba(31,38,135,0.15)",
        }}
      >
      {gradingLoading && <LoadingOverlay />}
        <DialogHeader className="mx-auto p-4 pb-2">
          <DialogTitle className="text-lg text-center font-bold text-primary dark:text-white drop-shadow-sm flex items-center justify-center gap-2">
            <svg className="h-6 w-6 text-primary dark:text-white" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M12 2l2.5 5.5L20 10l-5 3.5L16 20l-4-2.5L8 20l1-6.5L4 10l5.5-2.5L12 2z" stroke="currentColor" strokeWidth="0.6" fill="currentColor" />
            </svg>
            Quiz IA - {chapter.title}
          </DialogTitle>
          <div className="text-center text-sm text-muted-foreground mt-1">Génère des questions adaptées au chapitre — qualité et variété</div>
        </DialogHeader>

        <div className="py-3 px-6">
          {!quiz && (
            <div className="w-full flex justify-center">
              {!loadingQuiz ? (
                <Button
                  onClick={handleGenerateQuiz}
                  disabled={loadingQuiz}
                  className="w-full max-w-md rounded-full inline-flex items-center justify-center gap-3 px-6 py-3 bg-gradient-to-r from-primary/95 to-secondary/95 text-white font-semibold shadow-lg hover:shadow-xl transform-gpu transition-all duration-150 ease-in-out hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/40"
                  aria-label="Générer le quiz"
                >
                  <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>Faire le test</span>
                </Button>
              ) : (
                <div className="w-full  max-w-md bg-gradient-to-r from-primary/20 to-secondary/20 dark:from-primary/10 dark:to-secondary/10 rounded-xl p-4 flex flex-col items-center gap-4 shadow-md border border-primary/10">
                  <div className="">
                    <div className="text-sm text-center font-semibold text-primary">Génération en cours</div>
                    <div className="text-xs text-center text-muted-foreground mt-1">Préparation des questions personnalisées — cela peut prendre quelques secondes</div>
                  </div>
                  <div className="">
                    <svg className="h-12 w-12 animate-spin text-primary" viewBox="0 0 50 50" aria-hidden>
                      <circle cx="25" cy="25" r="20" stroke="rgba(255,255,255,0.15)" strokeWidth="6" fill="none" />
                      <path d="M25 5 a20 20 0 0 1 0 40" stroke="url(#g-spinner)" strokeWidth="6" strokeLinecap="round" fill="none" />
                      <defs>
                        <linearGradient id="g-spinner" x1="0%" x2="100%">
                          <stop offset="0%" stopColor="#06b6d4" />
                          <stop offset="100%" stopColor="#7c3aed" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>
              )}
            </div>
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
                <QuizResults
                  score={score}
                  minScore={MIN_SCORE}
                  feedback={feedback}
                  gradingLoading={gradingLoading}
                  showDetails={showDetails}
                  setShowDetails={setShowDetails}
                  onOpenChange={onOpenChange}
                  handleRetry={handleRetry}
                  gradingResults={gradingResults}
                />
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
