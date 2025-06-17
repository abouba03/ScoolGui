"use client";

import { useState, useTransition } from "react";
import { updateVirtualChapter } from "@/lib/actions/virtual-chapter";
import { toast } from "sonner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Video, Presentation } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChapterDisplayFormProps {
  chapterId: string;
  courseId: string;
  initialType: "VIDEO" | "SLIDES";
}

export function ChapterDisplayForm({
  chapterId,
  courseId,
  initialType,
}: ChapterDisplayFormProps) {
  const [value, setValue] = useState<"VIDEO" | "SLIDES">(initialType);
  const [isPending, startTransition] = useTransition();

  const handleChange = (newValue: string) => {
    setValue(newValue as "VIDEO" | "SLIDES");
    startTransition(async () => {
      await updateVirtualChapter({
        id: chapterId,
        courseId,
        data: {
          displayType: newValue as "VIDEO" | "SLIDES",
        },
      });
      toast.success("Type de contenu mis à jour");
    });
  };

  return (
    <div className="space-y-4 mt-6">
      <Label className="text-sm font-semibold">Type de contenu du chapitre</Label>

      <RadioGroup
        value={value}
        onValueChange={handleChange}
        className="grid grid-cols-2 gap-4"
      >
        <Label
          htmlFor="video"
          className={cn(
            "cursor-pointer rounded-md border px-4 py-3 flex items-center gap-3 text-sm font-medium transition hover:border-primary",
            value === "VIDEO" ? "border-primary bg-primary/5" : "border-muted"
          )}
        >
          <RadioGroupItem id="video" value="VIDEO" className="mt-0.5" disabled={isPending} />
          <Video className="h-5 w-5 text-muted-foreground" />
          Vidéo
        </Label>

        <Label
          htmlFor="slides"
          className={cn(
            "cursor-pointer rounded-md border px-4 py-3 flex items-center gap-3 text-sm font-medium transition hover:border-primary",
            value === "SLIDES" ? "border-primary bg-primary/5" : "border-muted"
          )}
        >
          <RadioGroupItem id="slides" value="SLIDES" className="mt-0.5" disabled={isPending} />
          <Presentation className="h-5 w-5 text-muted-foreground" />
          Diapositives
        </Label>
      </RadioGroup>
    </div>
  );
}
