//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\(course)\courses\[courseId]\chapters\[chapterId]\_components\video-player.tsx
"use client";

import axios from "axios";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { Loader2, Lock } from "lucide-react";

import { cn } from "@/lib/utils";
import { useConfettiStore } from "@/hooks/use-confetti-store";

interface VideoPlayerProps {
  videoUrl: string;
  courseId: string;
  chapterId: string;
  nextChapterId?: string;
  isLocked: boolean;
  completeOnEnd: boolean;
  title: string;
};

export const VideoPlayer = ({
  videoUrl,
  courseId,
  chapterId,
  nextChapterId,
  isLocked,
  completeOnEnd,
  title,
}: VideoPlayerProps) => {
  const [isReady, setIsReady] = useState(false);
  const router = useRouter();
  const confetti = useConfettiStore();
  const videoRef = useRef<HTMLVideoElement>(null);

  const onEnd = async () => {
    try {
      if (completeOnEnd) {
        await axios.put(`/api/courses/${courseId}/chapters/${chapterId}/progress`, {
          isCompleted: true,
        });

        if (!nextChapterId) {
          confetti.onOpen();
        }

        toast.success("Progress updated");
        router.refresh();

        if (nextChapterId) {
          router.push(`/courses/${courseId}/chapters/${nextChapterId}`);
        }
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="relative aspect-video bg-black">
      {!isReady && !isLocked && (
        <div className="absolute inset-0 flex items-center justify-center bg-primary/10">
          <Loader2 className="h-8 w-8 animate-spin text-primary/10" />
        </div>
      )}
      {isLocked && (
        <div className="absolute inset-0 flex items-center justify-center bg-primary/10 flex-col gap-y-2 text-primary/10 z-10">
          <Lock className="h-8 w-8" />
          <p className="text-sm">Ce chapitre est verrouillé</p>
        </div>
      )}
      {!isLocked && (
        <video
          ref={videoRef}
          className={cn("w-full h-full object-cover rounded-md", !isReady && "hidden")}
          controls
          controlsList="nodownload" // ✅ empêche le bouton de téléchargement
          autoPlay
          onCanPlay={() => setIsReady(true)}
          onEnded={onEnd}
        >
          <source src={videoUrl} type="video/mp4" />
          Votre navigateur ne supporte pas la lecture de vidéo.
        </video>

      )}
    </div>
  );
};
