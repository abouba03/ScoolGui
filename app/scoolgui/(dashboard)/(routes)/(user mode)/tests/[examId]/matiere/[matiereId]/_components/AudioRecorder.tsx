"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Mic, StopCircle, Upload, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils"; // facultatif si tu veux gérer les classNames dynamiquement

const AudioRecorder = ({ onSave }: { onSave: (audioUrl: string) => void }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    setAudioUrl(null);
    setIsRecording(false);
    setUploadSuccess(false);
    audioChunksRef.current = [];
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        audioChunksRef.current = [];
      };

      recorder.start();
      setIsRecording(true);
    } catch (error) {
      alert("Impossible d'accéder au microphone. Vérifie les permissions.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const uploadAudio = async () => {
    if (!audioUrl) return;
    setIsUploading(true);
    try {
      const blob = await fetch(audioUrl).then((res) => res.blob());
      const formData = new FormData();
      formData.append("file", blob, "recording.webm");

      const response = await fetch(
        "/api/examens/[examId]/matieres/[matiereId]/evaluations/[evaluationId]/audio",
        { method: "POST", body: formData }
      );

      if (response.ok) {
        const data = await response.json();
        onSave(data.audioUrl);
        setUploadSuccess(true);
      } else {
        alert("Échec de l'envoi.");
      }
    } catch (err) {
      alert("Erreur lors de l'envoi.");
    }
    setIsUploading(false);
  };

  const reset = () => {
    setAudioUrl(null);
    setUploadSuccess(false);
    setIsRecording(false);
    audioChunksRef.current = [];
  };

  return (
    <div className="max-w-lg w-full mx-auto mt-10 p-6  dark:bg-muted border rounded-xl shadow-md space-y-6">
      <h2 className="text-2xl font-semibold text-center">Enregistreur vocal</h2>

      {uploadSuccess ? (
        <div className="text-center text-green-600 font-medium">✅ Audio enregistré avec succès</div>
      ) : (
        <>
          <div className="flex justify-center">
            <Button
              onClick={isRecording ? stopRecording : startRecording}
              variant={isRecording ? "destructive" : "default"}
              disabled={isUploading}
              size="lg"
              className="w-full flex items-center gap-2"
            >
              {isRecording ? <StopCircle className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              {isRecording ? "Arrêter" : "Démarrer l'enregistrement"}
            </Button>
          </div>

          {audioUrl && (
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-md shadow-sm">
                <p className="text-sm text-muted-foreground mb-2">Lecture de l&apos;enregistrement :</p>
                <audio controls className="w-full">
                  <source src={audioUrl} type="audio/webm" />
                </audio>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={reset}
                  variant="outline"
                  disabled={isUploading}
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" /> Recommencer
                </Button>

                <Button
                  onClick={uploadAudio}
                  disabled={isUploading}
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Envoi...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" /> Envoyer
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AudioRecorder;
