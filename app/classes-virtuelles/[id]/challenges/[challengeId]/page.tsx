"use client";
import { Button } from "@/components/ui/button";
import { Loader2, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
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

interface Attempt {
  id: string;
}

interface PageProps {
  params: { id: string; challengeId: string };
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
  const [enrollment, setEnrollment] = useState<any>(null);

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

        setEnrollment(enrollmentData);
        setHasAccess(true);

        const attemptRes = await fetch(
          `/api/virtual-classrooms/${classroomId}/challenges/${challengeId}/attempt`
        );
        if (attemptRes.ok) {
          setAttempted(true);
          setLoading(false);
          return;
        }
        
        const challengeRes = await fetch(
          `/api/virtual-classrooms/${classroomId}/challenges/${challengeId}`
        );
        if (challengeRes.ok) {
          const challengeData = await challengeRes.json();
          setChallenge(challengeData.challenge);
        }
        setLoading(false);
      } catch (error) {
        console.error("Erreur lors de la vérification d'accès:", error);
        setHasAccess(false);
        setLoading(false);
      }
    }
    fetchData();
  }, [classroomId, challengeId]);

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

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setAnswers({ ...answers, [q.id]: e.target.value });
  }

  function canGoNext() {
    return !!answers[q.id];
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData();
    formData.append("challengeId", challengeId);
    formData.append("classroomId", classroomId);
    Object.entries(answers).forEach(([qid, value]) => {
      formData.append(`question_${qid}`, value);
    });
    const res = await fetch(
      `/api/virtual-classrooms/${classroomId}/challenges/${challengeId}/submit`,
      { method: "POST", body: formData }
    );
    if (res.redirected) {
      router.push(res.url);
    } else {
      setSubmitting(false);
      alert("Erreur lors de la soumission.");
    }
  }

  return (
    <div className=" p-6 flex flex-col min-h-[80vh] justify-center">
      <div className="mb-4 ">
        <h1 className="text-3xl font-bold mb-2 text-primary">{challenge.title}</h1>
        <div className="text-muted-foreground">{challenge.description}</div>
      </div>
      <form onSubmit={handleSubmit} className="relative bg-background rounded-2xl shadow-xl p-8 flex flex-col items-center">
        <div className="absolute left-4 top-4 text-xs text-muted-foreground">
          Question {current + 1} / {questions.length}
        </div>
        <div className="w-full flex flex-col items-center">
          <div className="mb-6 w-full">
            <div className="text-lg font-semibold mb-4 flex flex-col gap-2">
              <span className=" bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                {q.type === "qcm" ? "QCM" : q.type === "vrai-faux" ? "Vrai/Faux" : "Réponse libre"}
              </span>
              <span className="text-center">{q.text}</span>
            </div>
            {q.type === "qcm" && q.options && (
              <div className="space-y-3">
                {JSON.parse(q.options).map((opt: string, i: number) => (
                  <label
                    key={i}
                    className={`flex items-center gap-3 px-4 py-2 rounded-lg border cursor-pointer transition
                      ${answers[q.id] === opt
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-muted/40"}
                    `}
                  >
                    <input
                      type="radio"
                      name={`question_${q.id}`}
                      value={opt}
                      checked={answers[q.id] === opt}
                      onChange={handleChange}
                      className="accent-primary"
                    />
                    <span className="text-base">{opt}</span>
                  </label>
                ))}
              </div>
            )}
            {q.type === "vrai-faux" && (
              <div className="flex justify-center gap-6 mt-2">
                {["vrai", "faux"].map((opt) => (
                  <label
                    key={opt}
                    className={`flex items-center gap-3 px-4 py-2 rounded-lg border cursor-pointer transition
                      ${answers[q.id] === opt
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-muted/40"}
                    `}
                  >
                    <input
                      type="radio"
                      name={`question_${q.id}`}
                      value={opt}
                      checked={answers[q.id] === opt}
                      onChange={handleChange}
                      className="accent-primary"
                    />
                    <span className="text-base capitalize">{opt}</span>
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
                className="w-full rounded-lg border px-4 py-2 mt-2 text-base focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Votre réponse"
                autoComplete="off"
              />
            )}
          </div>
        </div>
        <div className="flex justify-between w-full mt-8">
          <Button
            type="button"
            variant="outline"
            onClick={() => setCurrent((c) => c - 1)}
            disabled={current === 0}
            className="gap-2"
          >
            <ChevronLeft className="h-5 w-5" />
            Précédent
          </Button>
          {current < questions.length - 1 ? (
            <Button
              type="button"
              onClick={() => setCurrent((c) => c + 1)}
              disabled={!canGoNext()}
              className="gap-2"
            >
              Suivant
              <ChevronRight className="h-5 w-5" />
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={!canGoNext() || submitting}
              className="gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin h-5 w-5" /> Envoi...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5" /> Valider mes réponses
                </>
              )}
            </Button>
          )}
        </div>
        <div className="w-full flex justify-center mt-6 gap-2">
          {questions.map((_, idx) => (
            <span
              key={idx}
              className={`inline-block h-2 w-6 rounded-full transition-all duration-200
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
  );
}