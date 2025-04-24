"use client";

import * as z from "zod";
import axios from "axios";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { File, Loader2, PlusCircle, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";  
import { Attachment, Course } from "@prisma/client";
import { FileUpload } from "@/components/file-upload";

interface AttachmentFormProps {
  initialData: Course & { attachments: Attachment[] };
  courseId: string;
}

const formSchema = z.object({
  url: z.string().min(1),
});

export const AttachmentForm = ({ initialData, courseId }: AttachmentFormProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();

  const toggleEdit = () => setIsEditing((current) => !current);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await axios.post(`/api/courses/${courseId}/attachments`, values);
      toast.success("Fichier ajouté !");
      toggleEdit();
      router.refresh();
    } catch {
      toast.error("Erreur lors de l’ajout du fichier");
    }
  };

  const onDelete = async (id: string) => {
    try {
      setDeletingId(id);
      await axios.delete(`/api/courses/${courseId}/attachments/${id}`);
      toast.success("Fichier supprimé !");
      router.refresh();
    } catch {
      toast.error("Erreur lors de la suppression");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mt-6 border bg-background text-foreground border-border rounded-md p-4 shadow-sm">
      <div className="font-medium flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Pièces jointes du cours</h3>
        <Button onClick={toggleEdit} variant="ghost" size="sm">
          {isEditing ? "Annuler" : (
            <>
              <PlusCircle className="h-4 w-4 mr-2" />
              Ajouter un fichier
            </>
          )}
        </Button>
      </div>

      {!isEditing && (
        <>
          {initialData.attachments.length === 0 && (
            <p className="text-sm text-muted-foreground italic">
              Aucun fichier ajouté pour l’instant.
            </p>
          )}

          {initialData.attachments.length > 0 && (
            <div className="space-y-2">
              {initialData.attachments.map((attachment) => (
                <div
                  key={attachment.id}
                  className="flex items-center p-3 w-full bg-primary/10 border border-border text-foreground rounded-md"
                >
                  <File className="h-4 w-4 mr-2 text-primary" />
                  <p className="text-xs line-clamp-1">{attachment.name}</p>

                  {deletingId === attachment.id ? (
                    <Loader2 className="h-4 w-4 ml-auto animate-spin" />
                  ) : (
                    <Button
                      onClick={() => onDelete(attachment.id)}
                      variant="ghost"
                      className="ml-auto hover:text-destructive"
                      size="icon"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {isEditing && (
        <div className="mt-4">
          <FileUpload
            endpoint="courseAttachment"
            onChange={(url) => url && onSubmit({ url })}
          />
          <p className="text-xs text-muted-foreground mt-2">
            Ajoutez tout document utile à la compréhension du cours.
          </p>
        </div>
      )}
    </div>
  );
};
