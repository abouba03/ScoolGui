"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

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
  className = "",
}: ClassItemProps) => {
  return (
    <Button
      onClick={() => onSelect(value)}
      variant="ghost"
      className={cn(
        "w-full justify-start px-3 py-2   border rounded-lg transition-all shadow-sm text-sm",
        "hover:bg-accent hover:text-accent-foreground",
        isSelected  ? "bg-primary/10 border-primary text-primary font-semibold"
          : "border-border bg-card text-card-foreground"
      )}
    >
      {label}
    </Button>
  );
};