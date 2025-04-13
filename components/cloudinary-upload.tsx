// components/cloudinary-upload.tsx
"use client";

import { useRef } from "react";

interface CloudinaryUploadProps {
  onChange: (url: string) => void;
}

export const CloudinaryUpload = ({ onChange }: CloudinaryUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload/image", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (data.url) {
      onChange(data.url); // ✅ envoie le lien complet
    }
  };

  return (
    <input
      ref={inputRef}
      type="file"
      accept="image/*"
      onChange={handleFileChange}
    />
  );
};
