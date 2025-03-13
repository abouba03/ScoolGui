"use client";

import { Button } from "@/components/ui/button";
import { Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";

interface ActionsExamProps {
  examId: string;
  isPublished: boolean;
  onUpdate: () => void;
}

export const ActionsExam = ({ examId, isPublished, onUpdate }: ActionsExamProps) => {
  const router = useRouter();

  const handlePublish = async () => {
    try {
      const endpoint = isPublished ? "unpublish" : "publish";
      await axios.patch(`/api/examens/${examId}/${endpoint}`);
      toast.success(`Examen ${isPublished ? "non publié" : "publié"}`);
      onUpdate();
    } catch {
      toast.error("Erreur lors de la mise à jour.");
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/examens/${examId}`);
      toast.success("Examen supprimé");
      router.push("/scoolgui/admin/exams");
    } catch {
      toast.error("Erreur lors de la suppression.");
    }
  };

  return (
    <div className="flex items-center gap-x-2">
      <Button variant="outline" size="sm" onClick={handlePublish}>
        {isPublished ? "Dépublier" : "Publier"}
      </Button>
      <Button variant="destructive" size="sm" onClick={handleDelete}>
        <Trash className="h-4 w-4" />
      </Button>
    </div>
  );
};
