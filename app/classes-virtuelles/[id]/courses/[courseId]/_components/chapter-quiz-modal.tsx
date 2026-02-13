"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import QuizResults from "./quiz-results";
import { QuizHeader } from "./quiz-header";
import { QuizProgressBar } from "./quiz-progress-bar";
import { QuestionCard } from "./quiz-question-card";
import { QuizNavigation } from "./quiz-navigation";
import { QuizStartScreen } from "./quiz-start-screen";
import { QuizLoadingScreen } from "./quiz-loading-screen";
import { QuizGradingOverlay } from "./quiz-grading-overlay";

const MIN_SCORE = 60;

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

  const isCurrentQuestionAnswered = 
    slideIdx < quiz?.length ? 
      answers[slideIdx] !== undefined && answers[slideIdx] !== "" 
      : false;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[85vh] p-0 gap-0 bg-transparent border-0 sm:rounded-2xl">
        <DialogTitle className="sr-only">Quiz IA - {chapter.title}</DialogTitle>
        
        <div className="relative w-full h-full flex flex-col bg-gradient-to-br from-gray-100 via-gray-50 to-gray-200 rounded-2xl overflow-hidden">
          
          {/* Header */}
          <QuizHeader 
            chapterTitle={chapter.title} 
            onClose={() => onOpenChange(false)} 
          />

          {/* Grading Overlay */}
          {gradingLoading && <QuizGradingOverlay />}

          {/* Main Content */}
          <div className="relative flex-1 overflow-y-auto">
            <div className="px-4 md:px-6 py-6">
              <div className="mx-auto w-full max-w-2xl">
                
                {/* Start Screen */}
                {!quiz && !loadingQuiz && (
                  <QuizStartScreen
                    onStart={handleGenerateQuiz}
                    isLoading={loadingQuiz}
                    error={quizError}
                  />
                )}

                {/* Loading Screen */}
                {loadingQuiz && <QuizLoadingScreen />}

                {/* Quiz Content */}
                {quiz && !loadingQuiz && (
                  <div className="space-y-4">
                    
                    {/* Progress Bar */}
                    <QuizProgressBar 
                      current={slideIdx} 
                      total={quiz.length}
                      isResult={slideIdx === quiz.length}
                    />

                    {/* Question Slide */}
                    {slideIdx < quiz.length && (
                      <div className="space-y-4">
                        <QuestionCard
                          question={{
                            type: quiz[slideIdx].type,
                            text: quiz[slideIdx].text,
                            options: quiz[slideIdx].options,
                          }}
                          selectedAnswer={answers[slideIdx]}
                          onAnswerChange={(answer) => handleChange(slideIdx, answer)}
                          submitted={submitted}
                        />
                      </div>
                    )}

                    {/* Result Slide */}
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

                    {/* Navigation */}
                    <QuizNavigation
                      onPrevious={handlePrev}
                      onNext={handleNext}
                      onSubmit={() => {
                        setSlideIdx(quiz.length);
                        handleSubmitQuiz();
                      }}
                      isFirstQuestion={slideIdx === 0}
                      isLastQuestion={slideIdx === quiz.length - 1}
                      submitted={submitted}
                      hasAnswered={isCurrentQuestionAnswered}
                      currentIndex={slideIdx}
                      totalQuestions={quiz.length}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
