"use client";

import { useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CloudinaryVideoUploadProps {
  onChange: (url: string) => void;
}

export const CloudinaryVirtualVideoUpload = ({
  onChange,
}: CloudinaryVideoUploadProps) => {
  const [loading, setLoading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("filename", file.name);

    setLoading(true);
    try {
      const res = await fetch("/api/upload/video/classe-virtuelle", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.url) {
        onChange(data.url);
      } else {
        alert("Échec de l'upload de la vidéo.");
      }
    } catch (err) {
      console.error("Erreur lors de l’upload :", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-primary/30 rounded-xl p-6 text-center bg-background cursor-pointer hover:shadow-md transition">
        <input
          type="file"
          accept="video/*"
          className="hidden"
          onChange={handleFileChange}
        />
        {loading ? (
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        ) : (
          <>
            <Upload className="h-6 w-6 mb-2 text-primary" />
            <p className="text-sm text-muted-foreground">
              Cliquez pour importer une vidéo
            </p>
          </>
        )}
      </label>
    </div>
  );
};
