"use client";
import { useState } from "react";
import { ArrowLeft, BookOpen, CheckCircle, Download, HelpCircle, ExternalLink, ChevronDown, ChevronUp, MoreVertical, Video, FileText, Lock, AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

const ChapterModal = dynamic(() => import("../_components/chapter-modal").then(m => m.ChapterModal), { ssr: false });
const ChapterQuizModal = dynamic(() => import("../_components/chapter-quiz-modal").then(m => m.ChapterQuizModal), { ssr: false });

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
          <div className="lg:col-span-2 space-y-8">
            <Card
              className="shadow-xl bg-white/70 dark:bg-background/70 border-none rounded-2xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20"
              style={{ boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.10)" }}
            >
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <span className="text-sm text-muted-foreground">
                    Contenu du Cours
                  </span>
                </div>
                <CardTitle className="text-2xl font-bold text-primary dark:text-white">{course.title}</CardTitle>
                <CardDescription className="text-base text-muted-foreground dark:text-gray-300 relative">
                  <span>{shownDesc}</span>
                  {isLongDesc && (
                    <button
                      type="button"
                      className="ml-2 inline-flex items-center text-primary dark:text-secondary font-semibold hover:underline focus:outline-none"
                      onClick={() => setDescExpanded((v) => !v)}
                      aria-label={descExpanded ? "Réduire la description" : "Voir plus"}
                    >
                      {descExpanded ? (
                        <>
                          Réduire <ChevronUp className="ml-1 w-4 h-4" />
                        </>
                      ) : (
                        <>
                          Voir plus <ChevronDown className="ml-1 w-4 h-4" />
                        </>
                      )}
                    </button>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium text-primary ">
                        Votre Progression
                      </span>
                      <span className="text-sm font-medium text-primary dark:text-secondary">
                        {progressPercent}%
                      </span>
                    </div>
                    <Progress
                      value={progressPercent}
                      className="h-2 rounded-full bg-secondary/30 dark:bg-primary/20"
                      style={{ boxShadow: "0 2px 8px 0 rgba(80, 80, 200, 0.10)" }}
                    />
                  </div>
                  <Separator />
                </div>
              </CardContent>
            </Card>

            <Card
              className="shadow-xl bg-white/70 dark:bg-background/70 border-none rounded-2xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20"
              style={{ boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.10)" }}
            >
              <CardHeader>
                <CardTitle className="text-xl font-bold text-primary dark:text-white flex flex-wrap items-center gap-3">
                  Programme de ta classes
                  <span className="ml-2 text-xs font-semibold bg-primary/10 text-primary  px-3 py-1 rounded-full shadow">
                    {course.chapters.length} leçons
                  </span>
                  <span className="ml-2 text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 px-3 py-1 rounded-full shadow">
                    {Object.values(progressObj).filter(Boolean).length} terminées
                  </span>
                </CardTitle>
                <CardDescription className="text-base text-muted-foreground dark:text-gray-300 mt-2">
                  Visualisez et progressez dans chaque leçon
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Message d'alerte pour chapitre verrouillé */}
                {lockedMessage && (
                  <div className="mb-4 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border-2 border-red-200 dark:border-red-800 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-500 flex items-center justify-center">
                      <Lock className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-red-700 dark:text-red-400 text-sm mb-1">
                        Leçon verrouillée
                      </h4>
                      <p className="text-sm text-red-600 dark:text-red-300">
                        {lockedMessage}
                      </p>
                    </div>
                    <button
                      onClick={() => setLockedMessage(null)}
                      className="flex-shrink-0 p-1 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
                    >
                      <X className="h-4 w-4 text-red-600 dark:text-red-400" />
                    </button>
                  </div>
                )}
                <div
                  className="flex flex-col gap-4 px-4 scrollbar-thin scrollbar-thumb-primary/30"
                  style={{
                    maxHeight: 420,
                    overflowY: "auto",
                    overscrollBehavior: "contain",
                  }}
                >
                  {course.chapters.length === 0 && (
                    <div className="text-muted-foreground text-center">
                      Aucune leçon pour ce cours.
                    </div>
                  )}
                  {course.chapters.map((chapter: any, index: number) => {
                    const isCompleted = !!progressObj[chapter.id];
                    const nextChapterId = course.chapters[index + 1]?.id;
                    const isVideo = !!chapter.videoUrl;
                    let hasSlides = false;
                    try {
                      if (chapter.slideContent) {
                        let parsed = typeof chapter.slideContent === "string"
                          ? JSON.parse(chapter.slideContent)
                          : chapter.slideContent;
                        hasSlides = Array.isArray(parsed.slides)
                          ? parsed.slides.length > 0
                          : Array.isArray(parsed) && parsed.length > 0;
                      }
                    } catch {
                      hasSlides = false;
                    }
                    const isUnlocked = chapterUnlockStatus[index];

                    // Nettoyer et tronquer la description
                    let desc = chapter.description ?? "";
                    let plainDesc = desc.replace(/<\/?p[^>]*>/gi, "").replace(/<[^>]+>/g, "");
                    let truncatedDesc = plainDesc.length > 85 ? plainDesc.slice(0, 85) + "..." : plainDesc;

                    return (
                      <div
                        key={chapter.id}
                        className={`
                          group relative  rounded-2xl transition-all duration-300 overflow-hidden flex cursor-pointer
                          ${isCompleted
                            ? "bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/30 dark:to-teal-950/30 border border-emerald-200/50 dark:border-emerald-800/50"
                            : "bg-white/70 dark:bg-zinc-900/70 border border-gray-200/50 dark:border-zinc-800/50"}
                          backdrop-blur-md shadow-sm
                          ${!isUnlocked ? "opacity-50" : "hover:shadow-lg hover:scale-[1.01] hover:border-primary/30"}
                        `}
                        onClick={() => {
                          if (!isUnlocked) {
                            const prevChapterTitle = index > 0 ? course.chapters[index - 1].title : "";
                            setLockedMessage(`Vous devez d'abord réussir le test de la leçon précédente: "${prevChapterTitle}"`);
                            return;
                          }
                          setSelectedChapter(chapter);
                          setSelectedIsCompleted(isCompleted);
                          setSelectedNextChapterId(nextChapterId);
                          setOpenModal(true);
                        }}
                      >
                        {/* Barre latérale gauche avec numéro */}
                        <div className={`
                          flex-shrink-0 w-8 sm:w-10 flex items-center justify-center
                          ${isCompleted
                            ? "bg-gradient-to-b from-emerald-500 via-teal-500 to-cyan-600"
                            : "bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-600"}
                          transition-all duration-300
                          ${!isUnlocked ? "" : "group-hover:w-10 sm:group-hover:w-12"}
                        `}>
                          <div className="text-white font-bold text-sm sm:text-base flex items-center justify-center">
                            {isCompleted ? (
                              <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.5} />
                            ) : (
                              <span>{index + 1}</span>
                            )}
                          </div>
                        </div>

                        <div className="flex-1 px-3 sm:px-4 py-4 sm:py-5 flex flex-col min-h-[140px] sm:min-h-[160px]">
                          {/* Header */}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex-1 min-w-0">
                              <h3 className={`
                                font-bold text-sm sm:text-base md:text-lg leading-tight mb-2
                                ${isCompleted 
                                  ? "text-emerald-700 dark:text-emerald-400" 
                                  : "text-gray-900 dark:text-white"}
                              `}>
                                {chapter.title}
                              </h3>
                              
                              {truncatedDesc && (
                                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2">
                                  {truncatedDesc}
                                </p>
                              )}
                            </div>

                            {/* Menu */}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className={`
                                    flex-shrink-0 h-8 w-8 rounded-lg transition-all
                                    ${!isUnlocked ? "opacity-50" : "hover:bg-gray-100 dark:hover:bg-zinc-800"}
                                  `}
                                  onClick={(e) => e.stopPropagation()}
                                  disabled={!isUnlocked}
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl border bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl">
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedChapter(chapter);
                                    setSelectedIsCompleted(isCompleted);
                                    setSelectedNextChapterId(nextChapterId);
                                    setOpenModal(true);
                                  }}
                                  disabled={!hasSlides && !isVideo}
                                  className="cursor-pointer rounded-lg py-2"
                                >
                                  <FileText className="h-4 w-4 mr-2" />
                                  <span className="text-sm font-medium">Voir le cours</span>
                                </DropdownMenuItem>
                                {isVideo && (
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedChapter(chapter);
                                      setSelectedIsCompleted(isCompleted);
                                      setSelectedNextChapterId(nextChapterId);
                                      setOpenModal(true);
                                    }}
                                    className="cursor-pointer rounded-lg py-2"
                                  >
                                    <Video className="h-4 w-4 mr-2" />
                                    <span className="text-sm font-medium">Regarder vidéo</span>
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!isUnlocked) return;
                                    setSelectedQuizChapter(chapter);
                                    setQuizKey(prev => prev + 1);
                                    setOpenQuizModal(true);
                                  }}
                                  disabled={!isUnlocked}
                                  className="cursor-pointer rounded-lg py-2"
                                >
                                  <HelpCircle className="h-4 w-4 mr-2" />
                                  <span className="text-sm font-medium">Faire le Test</span>
                                </DropdownMenuItem>
                                <div className="h-px bg-gray-200 dark:bg-zinc-700 my-1 mx-2" />
                                <DropdownMenuItem disabled className="text-muted-foreground rounded-lg py-2 text-xs">
                                  <BookOpen className="h-3.5 w-3.5 mr-2" />
                                  Mémo (Bientôt)
                                </DropdownMenuItem>
                                <DropdownMenuItem disabled className="text-muted-foreground rounded-lg py-2 text-xs">
                                  <HelpCircle className="h-3.5 w-3.5 mr-2" />
                                  Discuter (Bientôt)
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>

                          {/* Footer */}
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-auto pt-3 border-t border-gray-100 dark:border-zinc-800">
                            {/* Badges */}
                            <div className="flex gap-2 items-center flex-wrap">
                              {isCompleted && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
                                  <CheckCircle className="h-3.5 w-3.5" />
                                  <span>OK</span>
                                </span>
                              )}
                              {!isUnlocked && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-400 text-xs font-semibold">
                                  🔒 Bloqué
                                </span>
                              )}
                              {hasSlides && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 text-xs">
                                  <FileText className="h-3.5 w-3.5" />
                                </span>
                              )}
                              {isVideo && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 text-xs">
                                  <Video className="h-3.5 w-3.5" />
                                </span>
                              )}
                            </div>

                            {/* CTA */}
                            <Button
                              size="sm"
                              className={`
                                w-full sm:w-auto h-10 px-6 rounded-xl font-bold text-sm transition-all shadow-lg
                                ${isUnlocked 
                                  ? "bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white hover:shadow-xl hover:scale-105" 
                                  : "bg-gray-300 dark:bg-zinc-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"}
                              `}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!isUnlocked) return;
                                setSelectedQuizChapter(chapter);
                                setQuizKey(prev => prev + 1);
                                setOpenQuizModal(true);
                              }}
                              disabled={!isUnlocked}
                            >
                              <HelpCircle className="h-4 w-4 mr-2" />
                              Faire le Test
                            </Button>
                          </div>
                        </div>

                        {/* Accent */}
                        {isCompleted && (
                          <div className="absolute bottom-0 left-8 sm:left-10 right-0 h-0.5 sm:h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-br-2xl" />
                        )}
                      </div>
                    );
                  })}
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
          <ChapterQuizModal
            key={selectedQuizChapter.id + "-" + quizKey}
            open={openQuizModal}
            onOpenChange={setOpenQuizModal}
            chapter={selectedQuizChapter}
            courseTitle={course.title}
            classroomName={params?.id}
            onQuizSuccess={async () => {
              await handleQuizSuccess(selectedQuizChapter.id);
            }}
          />
        )}
      </div>
    </div>
  );
}