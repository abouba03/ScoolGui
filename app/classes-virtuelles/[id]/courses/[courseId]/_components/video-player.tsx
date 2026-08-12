"use client";

import axios from "axios";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { Loader2, Lock, PlayCircle } from "lucide-react";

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
  onCompleted,
}: VideoPlayerProps & { onCompleted?: () => void }) => {
  const [isReady, setIsReady] = useState(false);
  const router = useRouter();
  const confetti = useConfettiStore();
  const videoRef = useRef<HTMLVideoElement>(null);

  const onEnd = async () => {
    // NE PAS compléter ici, le quiz est obligatoire
  };

  return (
    <div className="relative overflow-hidden rounded-[22px] border border-slate-200 bg-slate-950 shadow-2xl shadow-slate-950/20 dark:border-zinc-800">
      {!isReady && !isLocked && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.25),_rgba(15,23,42,0.9))]">
          <div className="flex flex-col items-center gap-3 text-sky-200">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
              <PlayCircle className="h-7 w-7" />
            </div>
            <Loader2 className="h-8 w-8 animate-spin text-sky-300" />
          </div>
        </div>
      )}

      {isLocked && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-900/85 text-slate-100">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
            <Lock className="h-7 w-7" />
          </div>
          <p className="text-sm font-medium">Ce chapitre est verrouillé.</p>
        </div>
      )}

      {!isLocked && (
        <video
          ref={videoRef}
          className={cn("h-full w-full object-cover", !isReady && "opacity-0")}
          controls
          controlsList="nodownload"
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