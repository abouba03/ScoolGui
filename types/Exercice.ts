// src/types/Exercice.ts
export type Exercice = {
    id: string;
    points: number;
    fichierUrls?: string[]; // 🔹 Ajout de fichierUrls ici
    texte: string;
    matiereId: string; // Ajoutez cette propriété
    type: "QCM" | "TRUE_FALSE" | "AUDIO" | "FICHIER";
    options?: { id: string; texte: string }[]; // Les options pour QCM et TRUE_FALSE
  };
  