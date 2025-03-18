"use client";

import { Matiere } from "@prisma/client";
import { Pencil } from "lucide-react";

interface MatieresListProps {
  items: Matiere[];
  onEdit: (id: string) => void; // Ajout correct de la propriété onEdit
}

export const MatieresList = ({ items, onEdit }: MatieresListProps) => {
  return (
    <div className="mt-4">
      {items.length ? (
        <div className="space-y-2">
          {items.map((matiere) => (
            <div
              key={matiere.id}
              className="flex items-center justify-between bg-primary/10 border border-primary/20 text-slate/10 rounded-md p-2"
            >
              <span>{matiere.nom}</span>
              <Pencil
                onClick={() => onEdit(matiere.id)}
                className="w-4 h-4 cursor-pointer hover:opacity-75 transition"
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate/10 italic">Aucune matière ajoutée.</p>
      )}
    </div>
  );
};
