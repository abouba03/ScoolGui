"use client";

import { useState, useEffect } from "react";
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

interface Question {
  id: string;
  type: "QCM" | "TRUE_FALSE" | "TEXT";
  question: string;
  options: string[] | null;
  points: number;
}

interface QuizData {
  attemptId: string;
  questions: Question[];
  totalQuestions: number;
  totalPoints: number;
  availableQuestions: number;
  chapterTitle: string;
  courseTitle: string;
}

interface GradingResult {
  questionId: string;
  question: string;
  type: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string | null;
  isCorrect: boolean | null;
  score: number;
  aiExplanation: string | null;
}

export function ChapterQuizModalV2({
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
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [gradingResults, setGradingResults] = useState<GradingResult[] | null>(null);
  const [gradingLoading, setGradingLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [feedback, setFeedback] = useState<string>("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [noQuestionsAvailable, setNoQuestionsAvailable] = useState(false);

  // Charger le quiz depuis la base de données (10 questions aléatoires)
  async function handleStartQuiz() {
    setLoadingQuiz(true);
    setQuizError(null);
    setQuizData(null);
    setAnswers({});
    setSubmitted(false);
    setScore(null);
    setGradingResults(null);
    setSlideIdx(0);
    setFeedback("");
    setNoQuestionsAvailable(false);
    
    try {
      const res = await fetch("/api/virtual-quiz/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId: chapter.id,
          questionCount: 10,
        }),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        if (errorData.error?.includes("Aucune question")) {
          setNoQuestionsAvailable(true);
          throw new Error("Aucune question disponible pour ce chapitre. L'administrateur doit d'abord ajouter des questions.");
        }
        throw new Error(errorData.error || "Erreur lors du chargement du quiz");
      }
      
      const data = await res.json();
      setQuizData(data);
      setStartTime(Date.now());
    } catch (e: any) {
      setQuizError(e.message || "Erreur lors du chargement du quiz");
    }
    setLoadingQuiz(false);
  }

  function handleChange(qIdx: number, value: string) {
    setAnswers((prev) => ({ ...prev, [qIdx]: value }));
  }

  // Soumettre le quiz pour correction (IA pour les textes, auto pour QCM/Vrai-Faux)
  async function handleSubmitQuiz() {
    if (!quizData) return;
    
    setGradingLoading(true);
    setSubmitted(true);
    
    const timeTaken = startTime ? Math.round((Date.now() - startTime) / 1000) : null;
    
    // Préparer les réponses
    const answersPayload = quizData.questions.map((q, idx) => ({
      questionId: q.id,
      userAnswer: answers[idx] || "",
    }));
    
    try {
      const res = await fetch("/api/virtual-quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId: quizData.attemptId,
          answers: answersPayload,
          timeTaken,
        }),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Erreur lors de la correction");
      }
      
      const result = await res.json();
      
      setScore(result.percentage);
      setGradingResults(result.results);
      
      // Générer le feedback basé sur le score
      if (result.percentage >= 90) {
        setFeedback("Excellent travail ! Vous maîtrisez parfaitement ce chapitre.");
      } else if (result.percentage >= 70) {
        setFeedback("Bon travail ! Quelques points à revoir mais vous êtes sur la bonne voie.");
      } else if (result.percentage >= MIN_SCORE) {
        setFeedback("Vous avez réussi mais il y a encore des points à améliorer.");
      } else {
        setFeedback("Il faut encore travailler ce chapitre. Relisez le cours et réessayez.");
      }
      
      // Marquer le succès si le score est suffisant
      if (result.percentage >= MIN_SCORE && onQuizSuccess) {
        await onQuizSuccess();
      }
    } catch (err: any) {
      setFeedback("Erreur lors de la correction. Veuillez réessayer.");
    } finally {
      setGradingLoading(false);
    }
  }

  function handleNext() {
    if (quizData && slideIdx < quizData.questions.length) {
      setSlideIdx(slideIdx + 1);
    }
  }
  
  function handlePrev() {
    if (slideIdx > 0) setSlideIdx(slideIdx - 1);
  }

  async function handleRetry() {
    await handleStartQuiz(); // Recharge de nouvelles questions aléatoires
  }

  // Convertir le type de question pour le composant QuestionCard
  function getQuestionType(type: string): "qcm" | "vrai-faux" | "texte" {
    switch (type) {
      case "QCM": return "qcm";
      case "TRUE_FALSE": return "vrai-faux";
      case "TEXT": return "texte";
      default: return "qcm";
    }
  }

  // Vérifier si la question courante a une réponse
  const isCurrentQuestionAnswered = 
    quizData && slideIdx < quizData.questions.length ? 
      answers[slideIdx] !== undefined && answers[slideIdx] !== "" 
      : false;

  // Convertir les résultats de grading au format attendu par QuizResults
  const formattedGradingResults = gradingResults?.map((r, idx) => ({
    index: idx,
    question: r.question,
    type: r.type === "QCM" ? "QCM" : r.type === "TRUE_FALSE" ? "VRAI-FAUX" : "TEXTE",
    studentAnswer: r.userAnswer || "—",
    expected: r.correctAnswer || "—",
    correct: r.isCorrect === true,
    explanation: r.aiExplanation || r.explanation || "",
    score: typeof r.score === 'number' ? r.score / 100 : 0, // Convertir de 0-100 à 0-1
  })) || null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[85vh] p-0 gap-0 bg-transparent border-0 sm:rounded-2xl">
        <DialogTitle className="sr-only">Quiz - {chapter.title}</DialogTitle>
        
        <div className="relative w-full h-full flex flex-col bg-gradient-to-br from-gray-100 via-gray-50 to-gray-200 dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900 rounded-2xl overflow-hidden">
          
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
                {!quizData && !loadingQuiz && (
                  <QuizStartScreen
                    onStart={handleStartQuiz}
                    isLoading={loadingQuiz}
                    error={quizError}
                    customMessage={noQuestionsAvailable ? 
                      "Aucune question disponible. L'administrateur doit ajouter des questions pour ce chapitre." :
                      undefined
                    }
                  />
                )}

                {/* Loading Screen */}
                {loadingQuiz && <QuizLoadingScreen />}

                {/* Quiz Content */}
                {quizData && !loadingQuiz && (
                  <div className="space-y-4">
                    
                    {/* Info banner */}
                    {!submitted && (
                      <div className="text-center text-sm text-muted-foreground bg-white/50 dark:bg-zinc-800/50 rounded-lg py-2 px-4">
                        {quizData.totalQuestions} questions sélectionnées parmi {quizData.availableQuestions} disponibles
                      </div>
                    )}
                    
                    {/* Progress Bar */}
                    <QuizProgressBar 
                      current={slideIdx} 
                      total={quizData.questions.length}
                      isResult={slideIdx === quizData.questions.length}
                    />

                    {/* Question Slide */}
                    {slideIdx < quizData.questions.length && (
                      <div className="space-y-4">
                        <QuestionCard
                          question={{
                            type: getQuestionType(quizData.questions[slideIdx].type),
                            text: quizData.questions[slideIdx].question,
                            options: quizData.questions[slideIdx].type === "TRUE_FALSE" 
                              ? ["Vrai", "Faux"] 
                              : quizData.questions[slideIdx].options || [],
                          }}
                          selectedAnswer={answers[slideIdx]}
                          onAnswerChange={(answer) => handleChange(slideIdx, answer)}
                          submitted={submitted}
                        />
                        
                        {/* Points indicator */}
                        <div className="text-right text-sm text-muted-foreground">
                          {quizData.questions[slideIdx].points} point{quizData.questions[slideIdx].points > 1 ? "s" : ""}
                        </div>
                      </div>
                    )}

                    {/* Result Slide */}
                    {slideIdx === quizData.questions.length && submitted && (
                      <QuizResults
                        score={score}
                        minScore={MIN_SCORE}
                        feedback={feedback}
                        gradingLoading={gradingLoading}
                        showDetails={showDetails}
                        setShowDetails={setShowDetails}
                        onOpenChange={onOpenChange}
                        handleRetry={handleRetry}
                        gradingResults={formattedGradingResults}
                      />
                    )}

                    {/* Navigation */}
                    <QuizNavigation
                      onPrevious={handlePrev}
                      onNext={handleNext}
                      onSubmit={() => {
                        setSlideIdx(quizData.questions.length);
                        handleSubmitQuiz();
                      }}
                      isFirstQuestion={slideIdx === 0}
                      isLastQuestion={slideIdx === quizData.questions.length - 1}
                      submitted={submitted}
                      hasAnswered={isCurrentQuestionAnswered}
                      currentIndex={slideIdx}
                      totalQuestions={quizData.questions.length}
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
