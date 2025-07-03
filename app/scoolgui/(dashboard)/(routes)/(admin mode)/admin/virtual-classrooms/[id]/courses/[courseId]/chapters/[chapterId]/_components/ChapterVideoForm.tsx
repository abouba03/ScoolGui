"use client";

import { useState, useTransition } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { updateVirtualChapter } from "@/lib/actions/virtual-chapter";
import { CloudinaryVirtualVideoUpload } from "@/components/cloudinary-virtual-video-upload";
import { Pencil, Save } from "lucide-react";

interface Props {
  courseId: string;
  chapterId: string;
  initialData: {
    videoUrl: string | null;
  };
}

export function ChapterVideoForm({ courseId, chapterId, initialData }: Props) {
  const [videoUrl, setVideoUrl] = useState(initialData.videoUrl || "");
  const [isPending, startTransition] = useTransition();
  const [isEditing, setIsEditing] = useState(!initialData.videoUrl);

  const handleUpload = (url: string) => {
    setVideoUrl(url);

    startTransition(async () => {
      try {
        await updateVirtualChapter({
          id: chapterId,
          courseId,
          data: { videoUrl: url },
        });

        toast.success("Vidéo mise à jour avec succès !");
        setIsEditing(false);
      } catch (error) {
        console.error(error);
        toast.error("Erreur lors de l’enregistrement de la vidéo.");
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-semibold">Vidéo du chapitre</Label>
        {!isEditing && videoUrl && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="w-4 h-4 mr-1" />
            Modifier la vidéo
          </Button>
        )}
      </div>

      {videoUrl && !isEditing && (
        <div className="aspect-video rounded-md overflow-hidden border border-muted shadow-md">
          <video controls className="w-full h-full">
            <source src={videoUrl} type="video/mp4" />
            Votre navigateur ne supporte pas la lecture de vidéos.
          </video>
        </div>
      )}

      {isEditing && (
        <div className="bg-muted/30 border border-dashed border-border p-4 rounded-lg">
          <CloudinaryVirtualVideoUpload onChange={handleUpload} />
        </div>
      )}
    </div>
  );
}
