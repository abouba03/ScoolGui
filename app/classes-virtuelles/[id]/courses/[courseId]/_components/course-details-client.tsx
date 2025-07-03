"use client";
import { useState } from "react";
import { ArrowLeft, BookOpen, CheckCircle, Download, HelpCircle, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

const ChapterModal = dynamic(() => import("../_components/chapter-modal").then(m => m.ChapterModal), { ssr: false });
const ChapterQuizModal = dynamic(() => import("../_components/chapter-quiz-modal").then(m => m.ChapterQuizModal), { ssr: false });

export default function CourseDetailsClient({ course, resources, courseProgress, progressPercent, params }: any) {
  const router = useRouter();
  const [openModal, setOpenModal] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState<any>(null);
  const [selectedIsCompleted, setSelectedIsCompleted] = useState(false);
  const [selectedNextChapterId, setSelectedNextChapterId] = useState<string | undefined>(undefined);
  const [descExpanded, setDescExpanded] = useState(false);
  const [openQuizModal, setOpenQuizModal] = useState(false);
  const [selectedQuizChapter, setSelectedQuizChapter] = useState<any>(null);
  const [quizKey, setQuizKey] = useState(0);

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
      <div className="relative z-10 p-4 sm:p-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <Link href={`/classes-virtuelles/${params}/courses`}>
            <Button
              variant="outline"
              size="sm"
              className="bg-white/70 dark:bg-background/70 backdrop-blur-md border-none shadow hover:shadow-md hover:bg-primary/10 dark:hover:bg-secondary/20 transition"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux Cours
            </Button>
          </Link>
          <Badge className="bg-gradient-to-r from-primary/80 to-secondary/80 text-white shadow-lg px-4 py-2 text-base rounded-full border-none">
            <BookOpen className="inline-block mr-2 h-5 w-5" />
            {course.title}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            className="bg-white/70 dark:bg-background/70 backdrop-blur-md border-none shadow hover:shadow-md hover:bg-primary/10 dark:hover:bg-secondary/20 transition"
          >
            <HelpCircle className="h-4 w-4 mr-2" />
            Aide
          </Button>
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
                  Chapitres du Cours
                  <span className="ml-2 text-xs font-semibold bg-primary/10 text-primary  px-3 py-1 rounded-full shadow">
                    {course.chapters.length} chapitres
                  </span>
                  <span className="ml-2 text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 px-3 py-1 rounded-full shadow">
                    {Object.values(progressObj).filter(Boolean).length} terminés
                  </span>
                </CardTitle>
                <CardDescription className="text-base text-muted-foreground dark:text-gray-300 mt-2">
                  Visualisez et progressez dans chaque chapitre
                </CardDescription>
              </CardHeader>
              <CardContent>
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
                      Aucun chapitre pour ce cours.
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

                    // Nettoyer et tronquer la description pour le responsive
                    let desc = chapter.description ?? "";
                    let plainDesc = desc.replace(/<\/?p[^>]*>/gi, "").replace(/<[^>]+>/g, "");
                    let truncatedDesc = plainDesc.length > 80 ? plainDesc.slice(0, 80) + "..." : plainDesc;

                    return (
                      <div
                        key={chapter.id}
                        className={`
                          group flex flex-col md:flex-row items-stretch gap-3 rounded-xl border border-border shadow-sm transition
                          hover:shadow-xl hover:border-primary/60 px-3 py-3
                          relative
                          ${isCompleted
                            ? "bg-gradient-to-r from-green-100/80 to-green-50/80 dark:from-green-900/40 dark:to-green-800/30 border-green-400/40 ring-2 ring-green-400/40"
                            : "bg-white/80 dark:bg-zinc-900/80"}
                          ${!isUnlocked ? "opacity-60 pointer-events-none select-none" : ""}
                          ${isCompleted ? "scale-[1.01] shadow-2xl" : ""}
                          w-full
                        `}
                        style={{
                          backdropFilter: "blur(4px)",
                          borderWidth: isCompleted ? 2 : 1,
                          borderColor: isCompleted ? "#22c55e" : undefined,
                          boxShadow: isCompleted
                            ? "0 8px 32px 0 rgba(34,197,94,0.10)"
                            : "0 8px 32px 0 rgba(31,38,135,0.10)",
                          transition: "all 0.2s cubic-bezier(.4,0,.2,1)",
                          minWidth: 0,
                        }}
                      >
                        {/* Colonne gauche: Timeline/Step indicator */}
                        <div className="flex flex-row md:flex-col items-center md:items-center gap-2 md:gap-0 md:mr-2">
                          <div className={`
                            h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center border-2
                            ${isCompleted
                              ? "border-green-500 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 animate-pulse"
                              : "border-muted-foreground/30 bg-muted-foreground/10 text-muted-foreground"}
                            font-bold text-base transition
                            shadow
                          `}>
                            {isCompleted ? <CheckCircle className="h-5 w-5 text-green-500" /> : index + 1}
                          </div>
                          {index < course.chapters.length - 1 && (
                            <div className={`hidden md:block w-px flex-1 ${isCompleted ? "bg-green-400/40" : "bg-muted-foreground/20"} mt-1 mb-1`} />
                          )}
                        </div>
                        {/* Colonne centrale: Infos chapitre */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className={`
                              px-2 py-0.5 rounded-full text-xs font-semibold
                              ${isCompleted
                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border border-green-400/40"
                                : "bg-muted text-muted-foreground"}
                              shadow-sm
                            `}>
                              {isCompleted ? "Terminé" : "À faire"}
                            </span>
                            <span className={`
                              px-2 py-0.5 rounded-full text-xs font-semibold
                              ${isVideo
                                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                                : hasSlides
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                                  : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800/40"}
                            `}>
                              {isVideo ? "Vidéo" : hasSlides ? "Slides" : "Aucun contenu"}
                            </span>
                            <span className="text-xs text-muted-foreground ml-2">
                              {chapter.duration ? `Durée : ${chapter.duration}` : ""}
                            </span>
                            {!isUnlocked && (
                              <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-destructive/10 text-destructive shadow-sm">
                                Verrouillé
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col gap-1">
                            <h3 className={`
                              font-semibold text-base truncate
                              ${isCompleted ? "text-green-700 dark:text-green-300" : "text-primary"}
                            `}>
                              {chapter.title}
                            </h3>
                            {truncatedDesc && (
                              <p className="text-xs text-muted-foreground truncate">{truncatedDesc}</p>
                            )}
                          </div>
                        </div>
                        {/* Colonne droite: Actions */}
                        <div className="flex flex-row md:flex-col gap-2 items-end md:items-center justify-end md:justify-center min-w-[110px] flex-wrap">
                          <Button
                            variant={isCompleted ? "secondary" : "default"}
                            size="sm"
                            className={`
                              shadow group-hover:scale-105 transition
                              ${isCompleted ? "bg-green-500/90 text-white hover:bg-green-600" : ""}
                              px-3 min-w-[90px] max-w-[120px] truncate
                            `}
                            onClick={() => {
                              setSelectedChapter(chapter);
                              setSelectedIsCompleted(isCompleted);
                              setSelectedNextChapterId(nextChapterId);
                              setOpenModal(true);
                            }}
                            disabled={!isUnlocked}
                          >
                            {isCompleted ? (
                              <>
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Revoir
                              </>
                            ) : (
                              <>
                                <BookOpen className="h-4 w-4 mr-1" />
                                Start
                              </>
                            )}
                          </Button>
                          {/* Le quiz est le seul moyen de déverrouiller */}
                          {isUnlocked && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="shadow group-hover:scale-105 transition px-3 min-w-[70px] max-w-[90px] truncate"
                              onClick={() => {
                                setSelectedQuizChapter(chapter);
                                setQuizKey(prev => prev + 1);
                                setOpenQuizModal(true);
                              }}
                            >
                              Quiz
                            </Button>
                          )}
                        </div>
                        {/* Progress bar for completed chapters */}
                        {isCompleted && (
                          <div className="absolute left-0 bottom-0 h-1 w-full bg-green-400/80 rounded-b-lg animate-pulse" />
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