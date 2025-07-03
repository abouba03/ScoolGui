"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { useConfettiStore } from "@/hooks/use-confetti-store";
import DOMPurify from "dompurify";
import QuillViewer from "@/components/QuillViewer";

interface SlideViewerProps {
  slides: { content: string }[];
  courseId: string;
  chapterId: string;
  nextChapterId?: string;
  isLocked: boolean;
  completeOnEnd: boolean;
  isCompleted: boolean;
}

export const SlideViewer = ({
  slides,
  courseId,
  chapterId,
  nextChapterId,
  isLocked,
  completeOnEnd,
  isCompleted,
  onCompleted,
}: SlideViewerProps & { onCompleted?: () => void }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const router = useRouter();
  const confetti = useConfettiStore();

  const onNext = async () => {
    const next = currentIndex + 1;

    if (next >= slides.length) {
      // NE PAS compléter ici, le quiz est obligatoire
      // if (completeOnEnd) {
      //   try {
      //     await axios.put(`/api/virtual-progress/chapter/${chapterId}`, {
      //       isCompleted: true,
      //       courseId: courseId,
      //     });
      //     toast.success("Chapitre terminé !");
      //     if (!nextChapterId) confetti.onOpen();
      //     if (onCompleted) onCompleted();
      //     if (nextChapterId) {
      //     } else {
      //       router.refresh();
      //     }
      //   } catch {
      //     toast.error("Une erreur s’est produite");
      //   }
      // }
    } else {
      setCurrentIndex(next);
    }
  };

  const onPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  if (isLocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground border bg-muted rounded-md p-4 text-center">
        <Lock className="w-8 h-8 mb-2" />
        <p className="text-sm">Ce chapitre est verrouillé. Achetez le cours pour y accéder.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-1 w-full max-w-5xl mx-auto">
      {/* Zone d'affichage du slide */}
      <div className="flex items-center justify-center min-h-[390px] max-h-[calc(100vh-200px)] overflow-auto border border-slate-900 rounded-lg bg-white dark:text-gray-300 p-3">
      <QuillViewer
      html={slides[currentIndex]?.content || "<p>Slide vide</p>"}
      className="prose-sm sm:prose lg:prose-lg dark:text-slate-950 rounded-md p-4 max-h-[390px]"
    />
</div>

      {/* Navigation */ }
  <div className="flex justify-between items-center pt-2">
    <Button
      variant="outline"
      onClick={onPrevious}
      disabled={currentIndex === 0}
    >
      <ArrowLeft className="w-4 h-4 mr-1" />
      Précédent
    </Button>

    <span className="text-sm text-muted-foreground">
      Slide {currentIndex + 1} / {slides.length}
    </span>

    <Button onClick={onNext} variant="default">
      {currentIndex === slides.length - 1 ? "Terminer" : "Suivant"}
      <ArrowRight className="w-4 h-4 ml-1" />
    </Button>
  </div>
    </div >
  );
};
