//C:\Users\aboub\OneDrive\Desktop\ScoolGui\components\file-upload.tsx
"use client";

import { UploadDropzone } from "@/lib/uploadthing";
import { ourFileRouter } from "@/app/api/uploadthing/core";
import toast from "react-hot-toast";

interface FileUploadProps {
  onChange: (url?: string) => void;
  endpoint: keyof typeof ourFileRouter;
}

export const FileUpload = ({
  onChange,
  endpoint,
}: FileUploadProps) => {
  return (
    <UploadDropzone
      endpoint={endpoint}
      onClientUploadComplete={(res) => {
        onChange(res?.[0].url);
      }}
      onUploadError={(error: Error) => {
        toast.error(`${error?.message}`);
      }}
      appearance={{
        container: " border-2 border-dashed border-border rounded-xl bg-background/80 backdrop-blur-md p-6 transition hover:shadow-lg",
        label: "text-sm  text-muted-foreground mb-2",
        button: "rounded-md py-2 px-4 hover:bg-primary/90 transition",
        allowedContent: "text-xs text-muted-foreground mt-1",
      }}
    />
  );
};