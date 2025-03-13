"use client";

import React, { useState, useRef, useEffect } from "react";

const AudioRecorder = ({ onSave }: { onSave: (audioUrl: string) => void }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Réinitialisation complète
  const resetAudioState = () => {
    setIsRecording(false);
    setAudioUrl(null);
    setUploadSuccess(false);
    audioChunksRef.current = [];
  };

  useEffect(() => {
    resetAudioState();
  }, []);

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        audioChunksRef.current = [];
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Erreur lors du démarrage de l'enregistrement :", error);
      alert("Vérifiez les permissions du microphone.");
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleUploadAudio = async () => {
    if (!audioUrl) {
      alert("Aucun audio à envoyer !");
      return;
    }

    setIsUploading(true);

    try {
      const audioBlob = await fetch(audioUrl).then((res) => res.blob());
      const formData = new FormData();
      formData.append("file", audioBlob, "enregistrement.webm");

      const response = await fetch(
        "/api/examens/[examId]/matieres/[matiereId]/evaluations/[evaluationId]/audio",
        { method: "POST", body: formData }
      );

      if (response.ok) {
        const data = await response.json();
        onSave(data.audioUrl);
        setUploadSuccess(true);
        console.log("✅ Audio téléchargé avec succès !");
      } else {
        console.error("❌ Erreur lors de l'upload.");
        alert("Échec de l'envoi de l'audio.");
      }
    } catch (error) {
      console.error("Erreur réseau :", error);
    }

    setIsUploading(false);
  };

  return (
    <div className="flex flex-col items-center space-y-6 p-6 m bg-white border border-gray-200 py-11 rounded-lg shadow-lg max-w-md mx-auto">
      <h2 className="text-lg font-semibold text-gray-700">🎤 Enregistrement Audio</h2>

      {uploadSuccess ? (
        <p className="text-green-600 font-semibold">✅ Audio importé avec succès !</p>
      ) : (
        <>
          <button
            onClick={isRecording ? handleStopRecording : handleStartRecording}
            disabled={isUploading}
            className={`w-full py-3 font-semibold rounded-md text-white shadow-sm transition-all ${
              isRecording
                ? "bg-red-500 hover:bg-red-600"
                : "bg-blue-500 hover:bg-blue-600"
            } ${isUploading && "opacity-50 cursor-not-allowed"}`}
          >
            {isRecording ? "🛑 Arrêter l'enregistrement" : "🎙 Commencer l'enregistrement"}
          </button>

          {audioUrl && (
            <div className="w-full space-y-4">
              <div className="bg-gray-100 p-4 rounded-md shadow-sm">
                <p className="text-sm text-gray-500 mb-2">🎧 Lecture de l'audio :</p>
                <audio controls className="w-full">
                  <source src={audioUrl} type="audio/webm" />
                </audio>
              </div>
              <div className="flex justify-between space-x-4">
                <button
                  onClick={resetAudioState}
                  disabled={isUploading}
                  className="flex-1 py-3 text-sm font-medium text-white bg-yellow-500 rounded-md hover:bg-yellow-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  🔄 Recommencer
                </button>
                <button
                  onClick={handleUploadAudio}
                  disabled={isUploading}
                  className="flex-1 py-3 text-sm font-medium text-white bg-green-500 rounded-md hover:bg-green-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUploading ? "📤 Envoi en cours..." : "✅ Envoyer"}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AudioRecorder;
