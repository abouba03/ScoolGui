"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { updateVirtualChapter } from "@/lib/actions/virtual-chapter";
import { toast } from "sonner";
import { Pencil, Save } from "lucide-react";
import QuillViewer from "@/components/QuillViewer";

interface Props {
  courseId: string;
  chapterId: string;
  initialData: {
    description: string | null;
  };
}

export function ChapterDescriptionForm({
  courseId,
  chapterId,
  initialData,
}: Props) {
  const [description, setDescription] = useState(initialData.description ?? "");
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    await updateVirtualChapter({
      id: chapterId,
      courseId,
      data: { description },
    });

    toast.success("Description mise à jour");
    setIsEditing(false);
    setLoading(false);
  };

  return (
    <div className="space-y-4 mt-6">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">Description du chapitre</Label>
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
        <div className="bg-muted/40 p-4 rounded-md border">
          {description ? (
            <QuillViewer html={description} className="text-sm prose prose-sm max-w-none" />
          ) : (
            <p className="text-sm text-muted-foreground italic">Aucune description fournie.</p>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Ex. : Ce chapitre traite des bases de l’électricité..."
            disabled={loading}
            className="resize-none"
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={loading}>
              <Save className="w-4 h-4 mr-1" />
              Enregistrer
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
