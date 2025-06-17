"use client";

import React, { useState, useEffect } from "react";
import { CldUploadWidget } from "next-cloudinary";
import { Upload, CheckCircle, Trash2, FileText, Image as ImageIcon } from "lucide-react";

const isImage = (url: string) =>
  /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(url);

const FileUpload = ({
  resetTrigger,
  onFilesChange,
}: {
  resetTrigger: number;
  onFilesChange?: (files: string[]) => void;
}) => {
  const [uploadedFileUrls, setUploadedFileUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    setUploadedFileUrls([]);
    setUploadSuccess(false);
  }, [resetTrigger]);

  useEffect(() => {
    if (onFilesChange) onFilesChange(uploadedFileUrls);
  }, [uploadedFileUrls, onFilesChange]);

  const handleSuccess = (info: any) => {
    if (info?.info?.secure_url) {
      setIsUploading(false);
      setUploadSuccess(true);

      const fileUrl = info.info.secure_url;
      setUploadedFileUrls((prev) => {
        const updatedUrls = [...prev, fileUrl];
        return updatedUrls;
      });

      setTimeout(() => setUploadSuccess(false), 2500);
    } else {
      setIsUploading(false);
      alert("Échec de l'envoi. Veuillez réessayer.");
    }
  };

  const handleRemoveFile = (index: number) => {
    const updated = uploadedFileUrls.filter((_, i) => i !== index);
    setUploadedFileUrls(updated);
  };

  return (
    <div className="w-full mx-auto bg-white/80 dark:bg-background/80 rounded-2xl shadow-xl border-none ring-1 ring-primary/10 dark:ring-secondary/20 p-6 flex flex-col gap-5 backdrop-blur-md">
      <div className="flex items-center gap-3 mb-2">
        <Upload className="w-7 h-7 text-primary animate-bounce" />
        <h2 className="text-xl font-bold text-primary dark:text-white">Téléverser vos fichiers</h2>
      </div>
      <p className="text-muted-foreground dark:text-gray-300 text-sm mb-2">
        Ajoutez vos images ou documents pour ce devoir. Formats supportés : jpg, png, pdf, etc.
      </p>
      <CldUploadWidget
        uploadPreset="ScoolGui"
        onSuccess={handleSuccess}
        config={{ cloud: { cloudName: "drwvtgujg" } }}
      >
        {({ open }) => (
          <button
            type="button"
            onClick={() => {
              setIsUploading(true);
              open();
            }}
            disabled={isUploading}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-primary/90 to-secondary/90 dark:from-secondary/90 dark:to-primary/90 text-white font-semibold shadow-lg hover:from-primary hover:to-secondary hover:scale-105 hover:shadow-xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Upload className="w-5 h-5" />
            {isUploading ? "Téléchargement..." : "Ajouter un fichier"}
          </button>
        )}
      </CldUploadWidget>

      {uploadSuccess && (
        <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 rounded-lg px-4 py-2 text-green-700 dark:text-green-200 font-medium shadow-sm animate-fade-in">
          <CheckCircle className="w-5 h-5" />
          Fichier téléchargé avec succès !
        </div>
      )}

      {uploadedFileUrls.length > 0 && (
        <div className="w-full">
          <p className="font-semibold text-primary dark:text-secondary mb-2">Fichiers téléchargés :</p>
          <ul className="space-y-3">
            {uploadedFileUrls.map((url, index) => (
              <li
                key={index}
                className="flex items-center justify-between bg-primary/5 dark:bg-secondary/10 border-none rounded-lg px-3 py-2 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  {isImage(url) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={url}
                      alt={`Fichier ${index + 1}`}
                      className="w-10 h-10 object-cover rounded-md border border-primary/20 dark:border-secondary/30 shadow"
                    />
                  ) : (
                    <FileText className="w-8 h-8 text-primary dark:text-secondary" />
                  )}
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary dark:text-secondary underline text-sm font-medium hover:text-primary/80 dark:hover:text-secondary/80 transition"
                  >
                    {url.split("/").pop()?.slice(0, 30) || "Voir le fichier"}
                  </a>
                </div>
                <button
                  onClick={() => handleRemoveFile(index)}
                  className="text-red-500 hover:text-red-700 transition p-1 rounded-full"
                  title="Supprimer"
                  type="button"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Champ caché pour le formulaire parent */}
      <input type="hidden" name="attachments" value={JSON.stringify(uploadedFileUrls)} />
    </div>
  );
};

export default FileUpload;