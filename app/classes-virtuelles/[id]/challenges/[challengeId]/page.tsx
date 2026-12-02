"use client";
import { Button } from "@/components/ui/button";
import { Loader2, ChevronRight, CheckCircle2, Clock3 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import RedirectPayment from "../../_components/redirect-payement";

interface Question {
  id: string;
  text: string;
  type: string;
  options?: string | null;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

interface ChallengeSession {
  startedAt: string;
  durationSeconds: number;
}

interface PageProps {
  params: { id: string; challengeId: string };
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((answer) => typeof answer === "string")
  );
}

export default function ChallengeSolvePage({ params }: PageProps) {
  const classroomId = params.id;
  const challengeId = params.challengeId;
  const router = useRouter();

  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempted, setAttempted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<{ [questionId: string]: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [deadlineAt, setDeadlineAt] = useState<number | null>(null);
  const [clockOffset, setClockOffset] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const timeoutSubmitted = useRef(false);
  const answersStorageKey = `challenge-answers:${classroomId}:${challengeId}`;

  useEffect(() => {
    async function fetchData() {
      try {
        const enrollmentRes = await fetch('/api/user/enrollment');
        if (!enrollmentRes.ok) {
          setHasAccess(false);
          setLoading(false);
          return;
        }

        const enrollmentData = await enrollmentRes.json();
        
        if (!enrollmentData || enrollmentData.VirtualClassroom?.id !== classroomId) {
          setHasAccess(false);
          setLoading(false);
          return;
        }

        const now = new Date();
        const endDate = enrollmentData.endDate ? new Date(enrollmentData.endDate) : null;
        const isExpired = endDate && now > endDate;
        const actualStatus = isExpired ? "EXPIRED" : enrollmentData.status;

        if (actualStatus !== "ACTIVE") {
          setHasAccess(false);
          setLoading(false);
          return;
        }

        setHasAccess(true);

        const attemptRes = await fetch(
          `/api/virtual-classrooms/${classroomId}/challenges/${challengeId}/attempt`
        );
        if (attemptRes.ok) {
          setAttempted(true);
          localStorage.removeItem(answersStorageKey);
          setLoading(false);
          return;
        }
        
        const challengeRes = await fetch(
          `/api/virtual-classrooms/${classroomId}/challenges/${challengeId}`
        );
        if (challengeRes.ok) {
          const challengeData: {
            challenge: Challenge;
            session: ChallengeSession;
            serverNow: number;
          } = await challengeRes.json();
          setChallenge(challengeData.challenge);

          const serverOffset = challengeData.serverNow - Date.now();
          const deadline =
            new Date(challengeData.session.startedAt).getTime() +
            challengeData.session.durationSeconds * 1000;
          setClockOffset(serverOffset);
          setDeadlineAt(deadline);
          setRemainingSeconds(
            Math.max(0, Math.ceil((deadline - (Date.now() + serverOffset)) / 1000))
          );

          const savedAnswers = localStorage.getItem(answersStorageKey);
          if (savedAnswers) {
            try {
              const parsedAnswers: unknown = JSON.parse(savedAnswers);
              if (isStringRecord(parsedAnswers)) {
                setAnswers(parsedAnswers);
              } else {
                localStorage.removeItem(answersStorageKey);
              }
            } catch {
              localStorage.removeItem(answersStorageKey);
            }
          }
        }
        setLoading(false);
      } catch (error) {
        console.error("Erreur lors de la vérification d'accès:", error);
        setHasAccess(false);
        setLoading(false);
      }
    }
    fetchData();
  }, [answersStorageKey, classroomId, challengeId]);

  useEffect(() => {
    if (deadlineAt === null) return;

    const updateRemainingTime = () => {
      setRemainingSeconds(
        Math.max(0, Math.ceil((deadlineAt - (Date.now() + clockOffset)) / 1000))
      );
    };

    updateRemainingTime();
    const intervalId = window.setInterval(updateRemainingTime, 1000);
    return () => window.clearInterval(intervalId);
  }, [clockOffset, deadlineAt]);

  const submitAnswers = useCallback(async (timedOut = false) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("challengeId", challengeId);
      formData.append("classroomId", classroomId);
      formData.append("timedOut", String(timedOut));
      Object.entries(answers).forEach(([qid, value]) => {
        formData.append(`question_${qid}`, value);
      });
      const res = await fetch(
        `/api/virtual-classrooms/${classroomId}/challenges/${challengeId}/submit`,
        { method: "POST", body: formData }
      );
      const data = await res.json().catch(() => null);

      if (res.ok && data?.redirectTo) {
        localStorage.removeItem(answersStorageKey);
        router.push(data.redirectTo);
        return;
      }

      if (res.status === 409) {
        localStorage.removeItem(answersStorageKey);
        router.push(`/classes-virtuelles/${classroomId}/challenges/${challengeId}/resultat`);
        return;
      }

      if (res.status === 425 && timedOut) {
        timeoutSubmitted.current = false;
        setRemainingSeconds(1);
        return;
      }

      alert(data?.error || "Erreur lors de la soumission.");
    } catch (error) {
      console.error("Erreur lors de la soumission du challenge:", error);
      alert("Erreur réseau lors de la soumission.");
    } finally {
      setSubmitting(false);
    }
  }, [answers, answersStorageKey, challengeId, classroomId, router, submitting]);

  useEffect(() => {
    if (remainingSeconds !== 0 || !challenge || timeoutSubmitted.current) return;
    timeoutSubmitted.current = true;
    void submitAnswers(true);
  }, [challenge, remainingSeconds, submitAnswers]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin h-8 w-8 mb-4 text-primary" />
        <div className="text-muted-foreground">Vérification de votre abonnement...</div>
      </div>
    );
  }

  if (hasAccess === false) {
    return <RedirectPayment />;
  }

  if (attempted) {
    return (
      <div className="p-8 text-center max-w-xl mx-auto">
        <div className="text-2xl font-bold mb-2 text-primary">Déjà tenté !</div>
        <div className="text-muted-foreground mb-4">
          Vous avez déjà participé à ce défi. Une seule tentative est autorisée.
        </div>
        <Button onClick={() => router.push(`/classes-virtuelles/${classroomId}/challenges`)}>
          Retour à la liste des challenges
        </Button>
      </div>
    );
  }

  if (!challenge) {
    return <div className="p-6 text-center">Challenge introuvable.</div>;
  }

  const questions = challenge.questions;
  const q = questions[current];
  let qcmOptions: string[] = [];
  if (q.type === "qcm" && q.options) {
    try {
      const parsed = JSON.parse(q.options);
      qcmOptions = Array.isArray(parsed) ? parsed : [];
    } catch {
      qcmOptions = [];
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const updatedAnswers = { ...answers, [q.id]: e.target.value };
    setAnswers(updatedAnswers);
    localStorage.setItem(answersStorageKey, JSON.stringify(updatedAnswers));
  }

  function canGoNext() {
    return !!answers[q.id];
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitAnswers();
  }

  return (
    <div className="min-h-[80vh] bg-gradient-to-b from-background via-background to-primary/5">
      <div className="mx-auto w-full max-w-3xl px-3 py-4 sm:px-6 sm:py-8">
        <div className="mb-4 sm:mb-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-3xl font-bold text-primary leading-tight">{challenge.title}</h1>
              {challenge.description ? (
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground line-clamp-2">{challenge.description}</p>
              ) : null}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <div className="rounded-full border bg-background px-3 py-1 text-xs font-semibold text-muted-foreground">
                {current + 1}/{questions.length}
              </div>
              {remainingSeconds !== null && (
                <div
                  role="timer"
                  aria-label={`Temps restant : ${Math.floor(remainingSeconds / 60)} minutes et ${remainingSeconds % 60} secondes`}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums ${
                    remainingSeconds <= 60
                      ? "border-destructive/40 bg-destructive/10 text-destructive"
                      : "bg-background text-muted-foreground"
                  }`}
                >
                  <Clock3 className="h-3.5 w-3.5" />
                  {String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:
                  {String(remainingSeconds % 60).padStart(2, "0")}
                </div>
              )}
              {remainingSeconds === 0 && (
                <p className="text-xs text-destructive" role="status" aria-live="polite">
                  {submitting ? "Temps écoulé, envoi des réponses..." : "Temps écoulé"}
                </p>
              )}
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${((current + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border/70 bg-background/95 shadow-lg backdrop-blur-sm p-4 sm:p-6"
        >
          <div className="mb-4 sm:mb-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-semibold">
                {q.type === "qcm" ? "QCM" : q.type === "vrai-faux" ? "Vrai/Faux" : "Réponse libre"}
              </span>
              <span className="text-xs text-muted-foreground">
                {Object.keys(answers).length} réponse{Object.keys(answers).length > 1 ? "s" : ""} enregistrée{Object.keys(answers).length > 1 ? "s" : ""}
              </span>
            </div>

            <h2 className="text-base sm:text-xl font-semibold leading-relaxed text-foreground">
              {q.text}
            </h2>
          </div>

          {q.type === "qcm" && qcmOptions.length > 0 && (
            <div className="space-y-2.5">
              {qcmOptions.map((opt: string, i: number) => (
                <label
                  key={i}
                  className={`
                    flex items-center gap-3 px-3.5 py-3 rounded-xl border cursor-pointer transition-all
                    min-h-[52px]
                    ${answers[q.id] === opt
                      ? "border-primary bg-primary/10 shadow-sm"
                      : "border-border hover:bg-muted/40"}
                  `}
                >
                  <input
                    type="radio"
                    name={`question_${q.id}`}
                    value={opt}
                    checked={answers[q.id] === opt}
                    onChange={handleChange}
                    disabled={submitting || remainingSeconds === 0}
                    className="accent-primary h-4 w-4"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">{opt}</span>
                </label>
              ))}
            </div>
          )}

          {q.type === "vrai-faux" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {["vrai", "faux"].map((opt) => (
                <label
                  key={opt}
                  className={`
                    flex items-center gap-3 px-3.5 py-3 rounded-xl border cursor-pointer transition-all min-h-[52px]
                    ${answers[q.id] === opt
                      ? "border-primary bg-primary/10 shadow-sm"
                      : "border-border hover:bg-muted/40"}
                  `}
                >
                  <input
                    type="radio"
                    name={`question_${q.id}`}
                    value={opt}
                    checked={answers[q.id] === opt}
                    onChange={handleChange}
                    disabled={submitting || remainingSeconds === 0}
                    className="accent-primary h-4 w-4"
                  />
                  <span className="text-sm sm:text-base capitalize font-medium">{opt}</span>
                </label>
              ))}
            </div>
          )}

          {q.type === "texte" && (
            <input
              type="text"
              name={`question_${q.id}`}
              value={answers[q.id] || ""}
              onChange={handleChange}
              disabled={submitting || remainingSeconds === 0}
              className="w-full rounded-xl border px-4 py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Votre réponse"
              autoComplete="off"
            />
          )}

          <div className="mt-6 sm:mt-8 flex justify-end">
            {current < questions.length - 1 ? (
              <Button
                type="button"
                onClick={() => setCurrent((c) => c + 1)}
                disabled={!canGoNext() || submitting || remainingSeconds === 0}
                className="gap-2 h-10 w-full sm:w-auto"
              >
                Suivant
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={!canGoNext() || submitting || remainingSeconds === 0}
                className="gap-2 h-10 w-full sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4" /> Envoi...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Valider mes réponses
                  </>
                )}
              </Button>
            )}
          </div>

          <div className="w-full flex justify-center mt-5 sm:mt-6 gap-1.5 sm:gap-2 flex-wrap">
            {questions.map((_, idx) => (
              <span
                key={idx}
                className={`inline-block h-2 w-5 sm:w-6 rounded-full transition-all duration-200
                  ${idx === current
                    ? "bg-primary"
                    : answers[questions[idx].id]
                    ? "bg-primary/40"
                    : "bg-muted-foreground/20"}
                `}
              />
            ))}
          </div>
        </form>
      </div>
    </div>
  );
}