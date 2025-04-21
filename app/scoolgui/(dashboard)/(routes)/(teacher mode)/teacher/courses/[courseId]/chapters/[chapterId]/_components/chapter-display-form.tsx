"use client";

import { Chapter, ChapterDisplayType } from "@prisma/client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "react-hot-toast";

interface Props {
  chapterId: string;
  courseId: string;
  initialType: ChapterDisplayType;
}

export const ChapterDisplayForm = ({ chapterId, courseId, initialType }: Props) => {
  const [type, setType] = useState<ChapterDisplayType>(initialType);
  const router = useRouter();

  const handleChange = async (newType: ChapterDisplayType) => {
    try {
      await axios.patch(`/api/courses/${courseId}/chapters/${chapterId}/display-type`, {
        displayType: newType
      });
      toast.success("Type de chapitre mis à jour !");
      setType(newType);
      router.refresh();
    } catch (error) {
      toast.error("Erreur lors du changement de type");
    }
  };

  return (
    <div className="mt-6 border bg-primary/10 rounded-md p-4">
      <h3 className="font-medium mb-4">Type de chapitre</h3>
      <div className="flex gap-4">
        <Button variant={type === "VIDEO" ? "default" : "outline"} onClick={() => handleChange("VIDEO")}>
          Vidéo
        </Button>
        <Button variant={type === "SLIDES" ? "default" : "outline"} onClick={() => handleChange("SLIDES")}>
          Slides (Présentation)
        </Button>
      </div>
    </div>
  );
};
