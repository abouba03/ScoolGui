"use client";

import { useState } from "react";
import { FileUpload } from "@/components/file-upload";
import { FileText, Trash } from "lucide-react";

interface Props {
  name?: string;
  defaultValue?: string;
  onChange?: (url: string) => void;
}

export default function ExerciseAttachmentUploader({ name = "correctionFiles", defaultValue, onChange }: Props) {
  const [fileUrl, setFileUrl] = useState(defaultValue || "");

  const handleRemove = () => {
    setFileUrl("");
    onChange?.("");
  };

  return (
    <div className="space-y-3">
      {!fileUrl && (
        <FileUpload
          endpoint="assignmentAttachment"
          onChange={(url) => {
            setFileUrl(url || "");
            onChange?.(url || "");
          }}
        />
      )}
      <input type="hidden" name={name} value={fileUrl} />
      {fileUrl && (
        <div className="flex items-center justify-between border border-muted rounded-lg px-4 py-2 bg-secondary/40">
          <div className="flex items-center gap-3 text-sm">
            <FileText className="h-5 w-5 text-primary" />
            <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
              {decodeURIComponent(fileUrl.split("/").pop() || "Fichier")}
            </a>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="text-destructive hover:underline text-xs flex items-center gap-1"
          >
            <Trash className="w-4 h-4" />
            Supprimer
          </button>
        </div>
      )}
    </div>
  );
}