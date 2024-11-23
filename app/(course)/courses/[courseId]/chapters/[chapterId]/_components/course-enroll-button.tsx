"use client";

import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";

interface CourseEnrollButtonProps {
  price: number | null; // Peut être `null` pour un cours gratuit
  isFree: boolean;
  courseId: string;
}

export const CourseEnrollButton = ({
  price,
  isFree,
  courseId,
}: CourseEnrollButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const onClick = async () => {
    try {
      setIsLoading(true);

      if (isFree) {
        // Si le cours est gratuit, effectuez un achat direct
        await axios.post(`/api/courses/${courseId}/free-enroll`);
        toast.success("Vous êtes inscrit avec succès !");
        window.location.reload(); // Actualise la page après l'inscription
      } else {
        // Sinon, redirigez vers Stripe
        const response = await axios.post(`/api/courses/${courseId}/checkout`);
        window.location.assign(response.data.url);
      }
    } catch (error) {
      console.error("Erreur :", error);
      toast.error("Une erreur est survenue.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={onClick}
      disabled={isLoading}
      size="sm"
      className="w-full md:w-auto"
    >
      {isFree ? "S'inscrire gratuitement" : `S'inscrire pour ${formatPrice(price!)}`}
    </Button>
  );
};
