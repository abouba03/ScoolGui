"use client";

import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

export const PageLoader = () => {
  const [progress, setProgress] = useState(75);
  const [tips, setTips] = useState([
    "Suivez-nous sur les réseaux sociaux pour gagner des prix !",
    "Découvrez nos nouvelles fonctionnalités en avant-première",
    "Participez à nos sondages pour améliorer la plateforme",
    "Des cadeaux exclusifs pour nos abonnés Facebook & Instagram",
    "Participez à nos defis pour gagner des prix",
    "Le premier du classement gagne un prix special chaque moi",
  ]);
  const [currentTip, setCurrentTip] = useState("");

  useEffect(() => {
    // Génère un pourcentage initial aléatoire entre 75% et 85%
    const initialProgress = 75 + Math.floor(Math.random() * 11);
    setProgress(initialProgress);

    // Sélectionne une astuce aléatoire
    setCurrentTip(tips[Math.floor(Math.random() * tips.length)]);

    // Simulation de progression
    const interval = setInterval(() => {
      setProgress(prev => {
        const randomIncrement = 1 + Math.floor(Math.random() * 3);
        return Math.min(prev + randomIncrement, 99); // Ne dépasse jamais 99%
      });
    }, 300 + Math.floor(Math.random() * 400)); // Intervalle aléatoire entre 300-700ms

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-lg">
      <div className="flex flex-col items-center gap-6 p-8 max-w-md text-center">
        {/* Animation moderne avec logo */}
        <div className="relative w-32 h-32">
          <Image
            src="/logo-home-page.png"
            alt="Logo de chargement"
            width={128}
            height={128}
            className="animate-float"
            priority
          />
        </div>

        {/* Texte avec animation */}
        <div className="space-y-2">
          <h3 className="text-2xl font-bold bg-gradient-to-r from-primary to-foreground bg-clip-text text-transparent">
            Préparation de votre espace
          </h3>
          <p className="text-muted-foreground">
            Nous rassemblons tout ce dont vous avez besoin...
          </p>
        </div>

        {/* Barre de progression améliorée */}
        <div className="w-full space-y-1">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Chargement</span>
            <span className="font-mono">{progress}%</span>
          </div>
          <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Message aléatoire avec icône */}
        <div className="flex items-start gap-2 text-xs text-muted-foreground animate-pulse-slow max-w-xs">
          <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2h-1V9z" clipRule="evenodd" />
          </svg>
          <p>{currentTip}</p>
        </div>
      </div>
    </div>
  );
};