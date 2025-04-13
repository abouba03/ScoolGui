"use client"; // Indique que ce composant est un Client Component

import { useState } from "react";
export default function PayButton({ examenId, isFree = false, prix }: {
    examenId: string;
    isFree?: boolean; // Propriété optionnelle
    prix: number;
  }) {
    const [isLoading, setIsLoading] = useState(false);
  
    const handleCheckout = async () => {
      try {
        setIsLoading(true);
  
        // Appeler l'endpoint de paiement
        const response = await fetch(`/api/examens/${examenId}/checkout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        });
  
        if (!response.ok) {
          throw new Error("Erreur lors de la création de la session de paiement");
        }
  
        // Récupérer l'URL de paiement depuis la réponse
        const { url } = await response.json();
  
        // Rediriger l'utilisateur vers l'URL de paiement
        window.location.href = url;
      } catch (error) {
        console.error("Erreur :", error);
      } finally {
        setIsLoading(false);
      }
    };
  
    return (
      <button
        onClick={handleCheckout}
        disabled={isLoading}
        className={`mt-4 w-full py-2 text-white text-sm font-medium rounded-lg transition ${
          isFree ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"
        }`}
      >
        {isLoading ? "Chargement..." : isFree ? "🎯 Voir les matières" : `💳 Payer ${prix}GNF`}
      </button>
    );
  }