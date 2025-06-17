"use client";

import { useRef, useState } from "react";
import Editor from "@/components/editor";
import FileUpload from "./file-upload";
import { Button } from "@/components/ui/button";

export default function AssignmentForm({ assignmentId, onSubmit }: { assignmentId: string, onSubmit: (formData: FormData) => void }) {
  const [content, setContent] = useState("");
  const [attachments, setAttachments] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError("Veuillez remplir votre réponse.");
      return;
    }
    if (attachments.length === 0) {
      setError("Veuillez ajouter au moins un fichier.");
      return;
    }
    setError(null);
    // Crée un FormData pour la server action
    const formData = new FormData(formRef.current!);
    formData.set("content", content);
    formData.set("attachments", JSON.stringify(attachments));
    formData.set("assignmentId", assignmentId);
    onSubmit(formData);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="content" className="block text-sm font-medium">
            Votre Réponse
          </label>
          <Editor value={content} onChange={setContent} />
        </div>
        <FileUpload resetTrigger={0} onFilesChange={setAttachments} />
        {error && <div className="text-red-600 text-sm">{error}</div>}
      </div>
      <div className="mt-6 flex justify-end">
        <Button type="submit">
          Soumettre le Devoir
        </Button>
      </div>
    </form>
  );
}