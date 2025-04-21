"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button"; // Adaptez selon votre système de composants

interface BackButtonProps {
  className?: string;
  variant?: "default" | "ghost" | "outline" | "link"; // Adaptez selon vos variants de bouton
  size?: "default" | "sm" | "lg" | "icon"; // Adaptez selon vos tailles
}

export const BackButton = ({
  className = "",
  variant = "outline",
  size = "default",
}: BackButtonProps) => {
  const router = useRouter();

  return (
    <Button
      onClick={() => router.back()}
      variant={variant}
      size={size}
      className={`gap-2 ${className}`}
      aria-label="Retour à la page précédente"
    >
      <ArrowLeft className="w-4 h-4" />
      <span>Retour</span>
    </Button>
  );
};