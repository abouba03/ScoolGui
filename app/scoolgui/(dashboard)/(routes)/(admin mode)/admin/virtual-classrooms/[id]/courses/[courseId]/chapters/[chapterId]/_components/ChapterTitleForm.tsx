"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { updateVirtualChapter } from "@/lib/actions/virtual-chapter";
import { Pencil, Save } from "lucide-react";

interface Props {
  courseId: string;
  chapterId: string;
  initialData: {
    title: string;
  };
}

export function ChapterTitleForm({ courseId, chapterId, initialData }: Props) {
  const [title, setTitle] = useState(initialData.title);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateVirtualChapter({
        id: chapterId,
        courseId,
        data: { title },
      });
      toast.success("Titre du chapitre mis à jour !");
      setIsEditing(false);
    } catch {
      toast.error("Échec de la mise à jour du titre");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 mt-4">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">Titre du chapitre</Label>
        {!isEditing && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="w-4 h-4 mr-1" />
            Modifier
          </Button>
        )}
      </div>

      {!isEditing ? (
        <div className="text-sm font-medium bg-muted/40 p-4 rounded-md border">
          {title || "Titre non défini."}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={loading}
            placeholder="Ex : Introduction aux bases"
            className="transition focus:ring-2 focus:ring-primary"
          />
          <div className="text-right">
            <Button type="submit" disabled={loading} size="sm">
              <Save className="w-4 h-4 mr-1" />
              Enregistrer
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
