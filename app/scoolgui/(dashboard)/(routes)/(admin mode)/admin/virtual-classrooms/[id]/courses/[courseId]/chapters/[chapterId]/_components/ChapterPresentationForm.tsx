"use client";

import { useState, useTransition } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { updateVirtualChapter } from "@/lib/actions/virtual-chapter";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Save, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";
import QuillViewer from "@/components/QuillViewer";

// Importer Editor dynamiquement côté client uniquement pour éviter "document is not defined"
const Editor = dynamic(() => import("@/components/editor"), { 
  ssr: false,
  loading: () => <div className="h-32 animate-pulse bg-gray-100 rounded-md" />
});

interface ChapterPresentationFormProps {
  chapterId: string;
  courseId: string;
  initialData: {
    slideContent: {
      slides: string[];
    } | null;
  };
}

export function ChapterPresentationForm({
  chapterId,
  courseId,
  initialData,
}: ChapterPresentationFormProps) {
  const [slides, setSlides] = useState<string[]>(
    initialData.slideContent?.slides || [""]
  );
  const [editing, setEditing] = useState(initialData.slideContent === null); // auto open if empty
  const [isPending, startTransition] = useTransition();

  const handleChange = (index: number, content: string) => {
    const updated = [...slides];
    updated[index] = content;
    setSlides(updated);
  };

  const handleAddSlide = () => {
    setSlides([...slides, ""]);
  };

  const handleRemoveSlide = (index: number) => {
    const updated = slides.filter((_, i) => i !== index);
    setSlides(updated.length > 0 ? updated : [""]);
  };

  const handleSave = () => {
    startTransition(async () => {
      await updateVirtualChapter({
        id: chapterId,
        courseId,
        data: { slideContent: { slides } },
      });
      toast.success("Présentation mise à jour !");
      setEditing(false);
    });
  };

  const hasContent = slides.some((s) => s.trim() !== "");

  return (
    <div className="space-y-6">
      {/* ✔️ Visuel si présentation existante */}
      {initialData.slideContent && !editing && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Présentation existante</Badge>
              <p className="text-sm text-muted-foreground">
                Ce chapitre contient une présentation avec {slides.length} slide{slides.length > 1 && "s"}
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
              <Pencil className="h-4 w-4 mr-1" />
              Modifier la présentation
            </Button>
          </div>

          <div className="space-y-2">
            {slides.map((s, i) => (
              <div
                key={i}
                className="bg-muted/40 p-4 rounded-md border text-sm text-muted-foreground"
              >
                {/* Use QuillViewer to preserve Quill classes, alignment, lists and KaTeX rendering */}
                <QuillViewer html={s || ""} className="max-w-none text-sm text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 🛠️ Mode édition */}
      {editing && (
        <>
          <div className="flex items-center gap-2">
            <Label className="text-sm font-semibold">Slides du Chapitre</Label>
            <Button size="sm" variant="outline" onClick={handleAddSlide}>
              <Plus className="h-4 w-4 mr-1" />
              Ajouter une slide
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={isPending}
              className="ml-auto"
            >
              <Save className="h-4 w-4 mr-1" />
              Enregistrer
            </Button>
          </div>

          {slides.map((content, index) => (
            <div
              key={index}
              className={cn(
                "bg-muted/30 rounded-lg border border-border p-4 space-y-4 transition-shadow",
                "hover:shadow-md"
              )}
            >
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-medium text-sm text-muted-foreground">
                  Slide {index + 1}
                </h3>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveSlide(index)}
                  disabled={slides.length <= 1}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
              <Editor
                value={content}
                onChange={(val: string) => handleChange(index, val)}
              />
            </div>
          ))}
        </>
      )}
    </div>
  );
}
