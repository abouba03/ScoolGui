"use client";

import { useState, useTransition } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { updateVirtualChapter } from "@/lib/actions/virtual-chapter";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface ChapterAccessFormProps {
  courseId: string;
  chapterId: string;
  initialData: {
    isPublished: boolean;
    isFree: boolean;
  };
}

export function ChapterAccessForm({
  courseId,
  chapterId,
  initialData,
}: ChapterAccessFormProps) {
  const [isPublished, setIsPublished] = useState(initialData.isPublished);
  const [isFree, setIsFree] = useState(initialData.isFree);
  const [isPending, startTransition] = useTransition();

  const handleUpdate = (field: "isPublished" | "isFree", value: boolean) => {
    startTransition(async () => {
      try {
        if (field === "isPublished") setIsPublished(value);
        else setIsFree(value);

        await updateVirtualChapter({
          id: chapterId,
          courseId,
          data: {
            isPublished: field === "isPublished" ? value : isPublished,
            isFree: field === "isFree" ? value : isFree,
          },
        });

        toast.success("Paramètre mis à jour !");
      } catch (error) {
        toast.error("Erreur lors de la mise à jour");
      }
    });
  };

  return (
    <div className="space-y-4 mt-6">
      <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
        <div className="space-y-1">
          <Label htmlFor="published" className="font-semibold">
            Chapitre publié
          </Label>
          <p className="text-sm text-muted-foreground">
            Rendre ce chapitre visible dans le cours.
          </p>
        </div>
        {isPending ? (
          <Loader2 className="animate-spin w-5 h-5 text-muted-foreground" />
        ) : (
          <Switch
            id="published"
            checked={isPublished}
            onCheckedChange={(val) => handleUpdate("isPublished", val)}
          />
        )}
      </div>

      <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
        <div className="space-y-1">
          <Label htmlFor="free" className="font-semibold">
            Chapitre gratuit
          </Label>
          <p className="text-sm text-muted-foreground">
            Autoriser les utilisateurs non abonnés à accéder à ce chapitre.
          </p>
        </div>
        {isPending ? (
          <Loader2 className="animate-spin w-5 h-5 text-muted-foreground" />
        ) : (
          <Switch
            id="free"
            checked={isFree}
            onCheckedChange={(val) => handleUpdate("isFree", val)}
          />
        )}
      </div>
    </div>
  );
}
