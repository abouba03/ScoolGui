"use client";
import { useState } from "react";
import { ArrowLeft, BookOpen, CheckCircle, Download, HelpCircle, ExternalLink, ChevronDown, ChevronUp, Lock, X } from "lucide-react";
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
const MentorChatModal = dynamic(() => import("../_components/mentor-chat-modal").then(m => m.default), { ssr: false });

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
  const [openMentorModal, setOpenMentorModal] = useState(false);
  const [selectedMentorChapter, setSelectedMentorChapter] = useState<any>(null);
  const [selectedFlashcardsChapter, setSelectedFlashcardsChapter] = useState<any>(null);
  const [flashcardsOpenSignal, setFlashcardsOpenSignal] = useState(0);

  const progressObj = courseProgress?.progress ?? {};

  // Uniquement le quiz réussi du chapitre précédent déverrouille le suivant
  const chapterUnlockStatus = course.chapters.map((chapter: any, idx: number) => {
    if (idx === 0) return true;
    const prevChapter = course.chapters[idx - 1];
    return !!progressObj[prevChapter.id];
  });

  // Ne marque plus le chapitre comme complété ici (regarder vidéo/slides ne débloque rien)
  const handleChapterCompleted = () => {
    setOpenModal(false);
    router.refresh();
  };

  // Quand le quiz est réussi, on marque le chapitre comme complété (déverrouille le suivant)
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
      {/* Background gradient & overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="w-full h-full bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10 transition-colors duration-500" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent dark:from-secondary/20 opacity-60" />
      </div>
      <div className="relative z-10 p-4 sm:p-8 mx-auto">
        <div className="flex flex-col gap-4 mb-10">
          {/* Titre du cours - priorité mobile */}
          <div className="flex justify-center">
            <Badge className="bg-primary/90 dark:bg-primary text-white shadow-lg px-5 py-2.5 text-base sm:text-lg rounded-2xl border border-white/10 backdrop-blur-sm">
              <BookOpen className="inline-block mr-2 h-5 w-5" />
              <span className="font-semibold">{course.title}</span>
            </Badge>
          </div>
          
          {/* Boutons de navigation */}
          <div className="flex items-center justify-between gap-3">
            <Link href={`/classes-virtuelles/${params}/courses`} className="group">
              <Button
                variant="outline"
                size="sm"
                className="relative overflow-hidden bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-gray-200/60 dark:border-zinc-700/60 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 px-4 py-2 rounded-xl"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <ArrowLeft className="h-4 w-4 sm:mr-2 relative z-10 group-hover:-translate-x-1 transition-transform duration-300" />
                <span className="relative z-10 font-medium text-xs sm:text-sm hidden sm:inline">Retour aux Matières</span>
                <span className="relative z-10 font-medium text-xs sm:hidden">Retour</span>
              </Button>
            </Link>
            
            <Button
              variant="outline"
              size="sm"
              className="relative overflow-hidden bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-gray-200/60 dark:border-zinc-700/60 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 px-4 py-2 rounded-xl group"
            >
              <div className="absolute inset-0 bg-blue-50/50 dark:bg-blue-950/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <HelpCircle className="h-4 w-4 sm:mr-2 relative z-10 text-blue-600 dark:text-blue-400 group-hover:rotate-12 transition-transform duration-300" />
              <span className="relative z-10 font-medium text-xs sm:text-sm text-blue-700 dark:text-blue-300 hidden sm:inline">Aide</span>
              <span className="relative z-10 font-medium text-xs text-blue-700 dark:text-blue-300 sm:hidden">Aide</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="relative overflow-hidden shadow-lg bg-white dark:bg-zinc-900 border-none rounded-2xl">
              {/* Gradient accent bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-800 to-green-500" />
              
              <CardHeader className="pb-4 pt-6">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-green-50 dark:from-blue-950/40 dark:to-green-950/40">
                      <BookOpen className="h-4 w-4 text-blue-700 dark:text-blue-400" />
                    </div>
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Cours
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span className="text-blue-700 dark:text-blue-400">{progressPercent}%</span>
                    <div className="h-1 w-16 rounded-full bg-gray-200 dark:bg-zinc-800 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-600 to-green-500 transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
                
                <CardTitle className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {course.title}
                </CardTitle>
                
                {plainDesc && (
                  <CardDescription className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    <span className="line-clamp-2">{plainDesc.slice(0, 120)}{plainDesc.length > 120 ? "..." : ""}</span>
                  </CardDescription>
                )}
              </CardHeader>
            </Card>

            <Card className="relative overflow-hidden shadow-2xl bg-white dark:bg-zinc-900 border-none rounded-2xl">
              {/* Gradient accent bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-800 via-blue-600 to-green-500" />
              
              <CardHeader className="pb-3 pt-5 px-4 sm:px-6">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <CardTitle className="text-lg sm:text-xl font-bold bg-gradient-to-r from-blue-800 to-green-600 bg-clip-text text-transparent">
                    Programme du Cours
                  </CardTitle>
                  
                  {/* Stats compacts */}
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-blue-100 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 font-bold">
                      {course.chapters.length} Leçons
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-green-100 dark:bg-green-950/40 text-green-800 dark:text-green-300 font-bold flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      {Object.values(progressObj).filter(Boolean).length}
                    </span>
                  </div>
                </div>
                <CardDescription className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                  Progressez à votre rythme à travers chaque leçon
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-0 px-0 pb-4">
                {/* Message d'alerte pour chapitre verrouillé */}
                {lockedMessage && (
                  <div className="mx-4 sm:mx-6 mb-4 p-3 rounded-xl bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950/30 dark:to-rose-950/30 border border-red-200 dark:border-red-800/50 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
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
                      onClick={() => setLockedMessage(null)}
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
                    onLockedMessage={setLockedMessage}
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
          <div className="space-y-8">
            <Card
              className="shadow-xl bg-white/70 dark:bg-background/70 border-none rounded-2xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20"
              style={{ boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.10)" }}
            >
              <CardHeader>
                <CardTitle className="text-lg font-bold text-primary dark:text-white">Ressources du Cours</CardTitle>
                <CardDescription className="text-base text-muted-foreground dark:text-gray-300">
                  Matériel supplémentaire pour ce cours
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {resources.length === 0 && (
                    <div className="text-muted-foreground text-center">
                      Aucune ressource disponible.
                    </div>
                  )}
                  {resources.map((resource: any) => (
                    <div
                      key={resource.id}
                      className="flex items-center gap-2 p-3 bg-muted/60 dark:bg-zinc-900/60 rounded-lg shadow-sm"
                    >
                      <Download className="h-5 w-5 text-primary" />
                      <div className="flex-grow">
                        <p className="text-sm font-medium">{resource.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {resource.type} - {resource.size || ""}
                        </p>
                      </div>
                      <Button
                        asChild
                        variant="ghost"
                        size="icon"
                        title="Télécharger"
                        className="hover:bg-primary/10 dark:hover:bg-secondary/20"
                      >
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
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

            <Card
              className="shadow-xl bg-gradient-to-br from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 border-none rounded-2xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20"
              style={{ boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.10)" }}
            >
              <CardHeader>
                <CardTitle className="text-lg font-bold text-primary dark:text-white">Mentor IA</CardTitle>
                <CardDescription className="text-base text-muted-foreground dark:text-gray-300">
                  Besoin d'aide avec ce cours ?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full bg-gradient-to-r from-primary/90 to-green-800 text-white font-bold shadow-md hover:from-primary hover:to-secondary hover:scale-105 hover:shadow-xl transition-all duration-200"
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