"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface CloudinaryVideoUploadProps {
  onChange: (url: string, name: string) => void;
}

export const CloudinaryVideoUpload = ({ onChange }: CloudinaryVideoUploadProps) => {
  const [loading, setLoading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    try {
      const res = await fetch("/api/upload/video", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.url) {
        onChange(data.url, file.name);
      } else {
        console.error("Échec de l'upload Cloudinary");
      }
    } catch (err) {
      console.error("Erreur upload:", err);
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
