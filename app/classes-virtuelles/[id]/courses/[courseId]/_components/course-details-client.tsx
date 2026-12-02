"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, CheckCircle, Download, HelpCircle, ExternalLink, ChevronDown, ChevronUp, Lock, X, Sparkles, Layers3, Target, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ChapterList } from "./chapter-list";
import { FlashcardsPanel } from "./flashcards-panel";

const ChapterModal = dynamic(() => import("../_components/chapter-modal").then(m => m.ChapterModal), { ssr: false });
const QuizModal = dynamic(() => import("../_components/quiz/quiz-modal").then(m => m.QuizModal), { ssr: false });
const MentorChatModal = dynamic(() => import("./mentor-chat-modal").then(m => m.default), { ssr: false });

export default function CourseDetailsClient({ course, resources, courseProgress, progressPercent, params }: any) {
  const router = useRouter();
  const { toast } = useToast();
  const [openModal, setOpenModal] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState<any>(null);
  const [selectedIsCompleted, setSelectedIsCompleted] = useState(false);
  const [selectedNextChapterId, setSelectedNextChapterId] = useState<string | undefined>(undefined);
  
  const [descExpanded, setDescExpanded] = useState(false);
  const [openQuizModal, setOpenQuizModal] = useState(false);
  const [selectedQuizChapter, setSelectedQuizChapter] = useState<any>(null);
  const [quizKey, setQuizKey] = useState(0);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);
  const [isLockedMessageClosing, setIsLockedMessageClosing] = useState(false);
  const [openMentorModal, setOpenMentorModal] = useState(false);
  const [selectedMentorChapter, setSelectedMentorChapter] = useState<any>(null);
  const [selectedFlashcardsChapter, setSelectedFlashcardsChapter] = useState<any>(null);
  const [flashcardsOpenSignal, setFlashcardsOpenSignal] = useState(0);

  const showLockedMessage = (message: string) => {
    setIsLockedMessageClosing(false);
    setLockedMessage(message);
  };

  const closeLockedMessage = () => {
    setIsLockedMessageClosing(true);
    setTimeout(() => {
      setLockedMessage(null);
      setIsLockedMessageClosing(false);
    }, 280);
  };

  useEffect(() => {
    if (!lockedMessage) return;

    const timeoutId = setTimeout(() => {
      closeLockedMessage();
    }, 3000);

    return () => clearTimeout(timeoutId);
  }, [lockedMessage]);

  const progressObj = courseProgress?.progress ?? {};

  // Les lecons sont accessibles librement; seuls les quiz valides comptent dans la progression.
  const chapterUnlockStatus = course.chapters.map(() => true);

  // Ne marque plus le chapitre comme complété ici (regarder vidéo/slides ne débloque rien)
  const handleChapterCompleted = () => {
    setOpenModal(false);
    router.refresh();
  };

  // Un quiz réussi valide uniquement le chapitre concerné et sa progression.
  async function handleQuizSuccess(chapterId: string) {
    await fetch(`/api/virtual-progress/chapter/${chapterId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isCompleted: true,
        courseId: course.id,
      }),
    });
    router.refresh();
  }

  // Nettoyer la description pour retirer les balises <p>...</p> et autres balises HTML
  let desc = course.description ?? "";
  let plainDesc = desc.replace(/<\/?p[^>]*>/gi, "").replace(/<[^>]+>/g, "");
  const maxDescLength = 180;
  const isLongDesc = plainDesc.length > maxDescLength;
  const shownDesc = !isLongDesc || descExpanded
    ? plainDesc
    : plainDesc.slice(0, maxDescLength) + "…";

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="h-full w-full bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent dark:from-secondary/20 opacity-60" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl p-4 sm:p-8">
        <header className="mb-6 overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/80 p-4 shadow-[0_20px_45px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/70 sm:p-6">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <Link href={`/classes-virtuelles/${params}/courses`} className="group">
                <Button
                  variant="outline"
                  size="sm"
                  className="relative h-10 overflow-hidden rounded-xl border-slate-200/80 bg-white/90 px-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-700/80 dark:bg-zinc-900"
                >
                  <ArrowLeft className="h-4 w-4 sm:mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                  <span className="hidden text-xs font-semibold sm:inline">Retour aux cours</span>
                  <span className="text-xs font-semibold sm:hidden">Retour</span>
                </Button>
              </Link>

              <div className="flex items-center gap-2">
                <Badge className="rounded-xl border border-blue-200/70 bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
                  <Layers3 className="mr-2 h-3.5 w-3.5" />
                  Matière
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-10 rounded-xl border-slate-200/80 bg-white/90 px-3 text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-300 hover:text-sky-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-200 dark:hover:border-sky-700 dark:hover:text-sky-300"
                >
                  <HelpCircle className="mr-2 h-4 w-4" />
                  <span className="text-xs font-semibold">Aide</span>
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div className="space-y-3">
                  <Badge className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-700 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Parcours en cours
                  </Badge>

                  <h1 className="text-2xl font-black leading-tight text-slate-900 dark:text-white sm:text-3xl">{course.title}</h1>
                  {plainDesc && (
                    <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {plainDesc.slice(0, 170)}{plainDesc.length > 170 ? "..." : ""}
                    </p>
                  )}
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Toutes les leçons sont accessibles. Un quiz réussi valide chaque chapitre.
                  </p>
                </div>

                <div className="rounded-[22px] border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-white to-white p-3 shadow-sm dark:border-emerald-900/50 dark:from-emerald-950/40 dark:via-zinc-900 dark:to-zinc-900">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-emerald-700/80 dark:text-emerald-300/80">Progression</p>
                      <p className="mt-1 text-2xl font-black leading-none text-emerald-700 dark:text-emerald-300">{progressPercent}%</p>
                    </div>

                    <div className="relative h-11 w-11 shrink-0">
                      <div className="absolute inset-0 rounded-full border-[4px] border-emerald-100 dark:border-emerald-900/70" />
                      <div
                        className="absolute inset-0 rounded-full border-[4px] border-transparent border-t-emerald-500 border-r-emerald-500 rotate-45"
                        style={{ transform: `rotate(${(progressPercent / 100) * 360 - 90}deg)` }}
                      />
                      <div className="absolute inset-[6px] rounded-full bg-emerald-100/70 dark:bg-emerald-950/40" />
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-950/60">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  <p className="mt-2 text-right text-[10px] font-semibold text-emerald-700/80 dark:text-emerald-300/80">
                    {Object.values(progressObj).filter(Boolean).length}/{course.chapters.length}
                  </p>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/70">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    <span>Leçons</span>
                    <BookOpen className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-lg font-black leading-none text-slate-900 dark:text-white">{course.chapters.length}</div>
                </div>
                <div className="rounded-2xl border border-violet-200/80 bg-violet-50/80 p-2.5 dark:border-violet-900 dark:bg-violet-950/30">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-300">
                    <span>Cible</span>
                    <Target className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-lg font-black leading-none text-violet-700 dark:text-violet-300">{progressPercent}%</div>
                </div>
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/80 p-2.5 dark:border-amber-900 dark:bg-amber-950/30">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-300">
                    <span>Ressources</span>
                    <FileText className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-lg font-black leading-none text-amber-700 dark:text-amber-300">{resources.length}</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-lg dark:border-zinc-800/80 dark:bg-zinc-900">
              <div className="h-1 bg-gradient-to-r from-violet-500 via-blue-600 to-sky-500" />

              <CardHeader className="pb-3 pt-5 px-4 sm:px-6">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <CardTitle className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    Programme du Cours
                  </CardTitle>

                  <span className="rounded-full border border-emerald-200 bg-emerald-100/70 px-3 py-1 text-xs font-bold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                    {course.chapters.length} Leçons
                  </span>
                </div>
                <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                  Progressez à votre rythme à travers chaque leçon
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-0 px-0 pb-4">
                {/* Message d'alerte pour chapitre verrouillé */}
                {lockedMessage && (
                  <div className={`mx-4 sm:mx-6 mb-4 p-3 rounded-xl bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950/30 dark:to-rose-950/30 border border-red-200 dark:border-red-800/50 flex items-start gap-3 transition-all duration-300 ${isLockedMessageClosing ? "opacity-0 -translate-y-1" : "opacity-100 translate-y-0"}`}>
                    <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center">
                      <Lock className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-red-800 dark:text-red-300 text-xs mb-1">
                        Leçon Verrouillée
                      </h4>
                      <p className="text-xs text-red-700 dark:text-red-400 leading-relaxed">
                        {lockedMessage}
                      </p>
                    </div>
                    <button
                      onClick={closeLockedMessage}
                      className="flex-shrink-0 p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-all duration-200"
                      aria-label="Fermer"
                    >
                      <X className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                    </button>
                  </div>
                )}

                {/* Container avec scroll - affiche 3.5 chapitres */}
                <div className="max-h-[680px] overflow-y-auto px-4 sm:px-6 scrollbar-thin scrollbar-thumb-blue-500/30 scrollbar-track-transparent hover:scrollbar-thumb-blue-500/50">
                  <ChapterList
                    chapters={course.chapters}
                    progressObj={progressObj}
                    chapterUnlockStatus={chapterUnlockStatus}
                    onLockedMessage={showLockedMessage}
                    onOpenChapter={(chapter, isCompleted, nextChapterId) => {
                      setSelectedChapter(chapter);
                      setSelectedIsCompleted(isCompleted);
                      setSelectedNextChapterId(nextChapterId);
                      setOpenModal(true);
                    }}
                    onOpenQuiz={(chapter) => {
                      setSelectedQuizChapter(chapter);
                      setQuizKey(prev => prev + 1);
                      setOpenQuizModal(true);
                    }}
                    onOpenMentor={(chapter) => {
                      setSelectedMentorChapter(chapter);
                      setOpenMentorModal(true);
                    }}
                    onOpenFlashcards={(chapter) => {
                      setSelectedFlashcardsChapter(chapter);
                      setFlashcardsOpenSignal((prev) => prev + 1);
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Colonne latérale */}
          <div className="space-y-4">
            <Card className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-lg dark:border-zinc-800/80 dark:bg-zinc-900">
              <div className="h-1 bg-gradient-to-r from-blue-500 via-sky-500 to-cyan-500" />
              <CardHeader className="pb-2 pt-4 px-4">
                <div className="flex items-center justify-between gap-3">
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Ressources du cours</CardTitle>
                  <Badge className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-700 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-300">
                    {resources.length}
                  </Badge>
                </div>
                <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                  Matériel supplémentaire pour ce cours
                </CardDescription>
              </CardHeader>
              <CardContent className="px-4 pb-4 pt-1">
                <div className="space-y-2.5">
                  {resources.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3 text-center text-sm text-slate-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-slate-400">
                      Aucune ressource disponible.
                    </div>
                  )}
                  {resources.map((resource: any) => (
                    <div
                      key={resource.id}
                      className="flex items-center gap-2 rounded-xl border border-slate-200/70 bg-slate-50/50 p-2.5 shadow-sm transition-all duration-200 hover:border-sky-300 hover:bg-sky-50/50 dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-sky-800 dark:hover:bg-sky-950/20"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                        <Download className="h-4 w-4" />
                      </div>
                      <div className="flex-grow">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{resource.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {resource.type} - {resource.size || ""}
                        </p>
                      </div>
                      <Button
                        asChild
                        variant="ghost"
                        size="icon"
                        title="Télécharger"
                        className="h-8 w-8 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40"
                      >
                        <a href={resource.url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <FlashcardsPanel
              chapter={selectedFlashcardsChapter || course.chapters?.[0]}
              courseTitle={course.title}
              openSignal={flashcardsOpenSignal}
            />

            <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-lg dark:border-zinc-800/80 dark:bg-zinc-900">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Mentor IA</CardTitle>
                <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                  Besoin d'aide avec ce cours ?
                </CardDescription>
              </CardHeader>
              <CardContent className="px-4 pb-4 pt-1">
                <Button
                  className="h-10 w-full rounded-xl bg-gradient-to-r from-blue-700 to-emerald-600 text-white text-sm font-bold shadow-sm transition-all duration-200 hover:from-blue-800 hover:to-emerald-700"
                  asChild
                >
                  <Link href={`/classes-virtuelles/${params?.id}/mentor`}>
                    <HelpCircle className="h-4 w-4 mr-2" />
                    Poser une Question
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Modal pour afficher le contenu du chapitre */}
        {selectedChapter && (
          <ChapterModal
            open={openModal}
            onOpenChange={setOpenModal}
            chapter={selectedChapter}
            courseId={course.id}
            nextChapterId={selectedNextChapterId}
            isCompleted={selectedIsCompleted}
            onCompleted={handleChapterCompleted}
            onGoToQuiz={() => {
              setOpenModal(false);
              setSelectedQuizChapter(selectedChapter);
              setQuizKey((prev) => prev + 1);
              setOpenQuizModal(true);
            }}
            courseTitle={course.title}
          />
        )}
        {/* Modal pour le quiz du chapitre */}
        {selectedQuizChapter && (
          <QuizModal
            key={selectedQuizChapter.id + "-" + quizKey}
            open={openQuizModal}
            onOpenChange={setOpenQuizModal}
            chapter={selectedQuizChapter}
            courseTitle={course.title}
            onQuizSuccess={async () => {
              await handleQuizSuccess(selectedQuizChapter.id);
            }}
          />
        )}
        {/* Modal pour discuter avec le mentor */}
        {selectedMentorChapter && (
          <MentorChatModal
            open={openMentorModal}
            onOpenChange={setOpenMentorModal}
            chapter={selectedMentorChapter}
            courseTitle={course.title}
          />
        )}
      </div>
    </div>
  );
}