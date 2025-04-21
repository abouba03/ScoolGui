"use client";

import React, { useState, useEffect } from "react";
import { CldUploadWidget } from "next-cloudinary";
import Image from "next/image";
import { Upload, CheckCircle, Trash2 } from "lucide-react";

const FileUpload = ({
  onUploadSuccess,
  resetTrigger,
}: {
  onUploadSuccess: (fileUrls: string[]) => void;
  resetTrigger: number;
}) => {
  const [uploadedFileUrls, setUploadedFileUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Réinitialiser les fichiers téléchargés lors du changement de question
  useEffect(() => {
    setUploadedFileUrls([]);
    setUploadSuccess(false);
  }, [resetTrigger]);

  const handleSuccess = (info: any) => {
    if (info?.info?.secure_url) {
      setIsUploading(false);
      setUploadSuccess(true);

      const fileUrl = info.info.secure_url;
      setUploadedFileUrls((prev) => {
        const updatedUrls = [...prev, fileUrl];
        onUploadSuccess(updatedUrls); // Informer le parent des fichiers mis à jour
        return updatedUrls;
      });

      setTimeout(() => setUploadSuccess(false), 3000); // Masquer le message après 3s
    } else {
      setIsUploading(false);
      alert("Échec de l'envoi. Veuillez réessayer.");
    }
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFileUrls((prev) => prev.filter((_, i) => i !== index));
    onUploadSuccess(uploadedFileUrls.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col items-center space-y-6 p-6 border border-gray-200 rounded-lg shadow-lg max-w-md mx-auto">
      <h2 className="text-lg font-semibold text-gray-700">📂 Téléverser un fichier</h2>

      <CldUploadWidget
        uploadPreset="ScoolGui"
        onSuccess={handleSuccess}
        config={{ cloud: { cloudName: "drwvtgujg" } }}
      >
        {({ open }) => (
          <button
            onClick={() => {
              setIsUploading(true);
              open();
            }}
            disabled={isUploading}
            className="flex items-center justify-center w-full py-3 font-semibold rounded-md text-white bg-blue-500 hover:bg-blue-600 shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-center flex-1">
              {isUploading ? "Téléchargement..." : "Ajouter un fichier"}
            </span>
          </button>
        )}
      </CldUploadWidget>

      {/* ✅ Message de succès */}
      {uploadSuccess && (
        <div className="text-green-600 font-semibold flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 text-green-500" />
          <span>Fichier téléchargé avec succès !</span>
        </div>
      )}

      {/* ✅ Affichage des fichiers téléchargés */}
      {uploadedFileUrls.length > 0 && (
        <div className="w-full space-y-3">
          <p className="text-gray-700 font-semibold">📁 Fichiers téléchargés :</p>
          {uploadedFileUrls.map((url, index) => (
            <div key={index} className="flex items-center justify-between border border-slate-700 p-3 rounded-md shadow-sm">
              <div className="flex items-center space-x-4">
                {/* <Image
                  src={url}
                  alt={`Fichier ${index + 1}`}
                  width={50}
                  height={50}
                  className="rounded-lg shadow-md object-cover"
                /> */}
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 underline text-sm"
                >
                  Voir le fichier
                </a>
              </div>
              <button
                onClick={() => handleRemoveFile(index)}
                className="text-red-500 hover:text-red-700 transition"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
