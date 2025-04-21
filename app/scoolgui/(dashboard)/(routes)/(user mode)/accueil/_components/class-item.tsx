"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// Déclaration de l'interface avant son utilisation
interface ClassItemProps {
  label: string;
  value: string;
  isSelected: boolean;
  onSelect: (id: string) => void;
  className?: string;
}

export const ClassItem = ({ 
  label, 
  value, 
  isSelected, 
  onSelect,
  className = "" 
}: ClassItemProps) => {
  return (
    <Button
      onClick={() => onSelect(value)}
      variant="ghost"
      className={cn(
        "w-full justify-start",
        isSelected && "bg-blue-100 text-blue-800",
        className
      )}
    >
      {label}
    </Button>
  );
};