"use client";

import { ArrowUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter, useSearchParams } from "next/navigation";

interface SortControlsProps {
  currentSortBy: string;
  currentOrder: string;
}

export default function SortControls({ currentSortBy, currentOrder }: SortControlsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateSort = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(key, value);
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6 p-4 bg-muted/30 rounded-lg border">
      <div className="flex items-center gap-2">
        <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Trier par :</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Select value={currentSortBy} onValueChange={(value) => updateSort('sortBy', value)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt">Date de création</SelectItem>
            <SelectItem value="name">Nom</SelectItem>
            <SelectItem value="students">Nombre d'élèves</SelectItem>
            <SelectItem value="price">Prix</SelectItem>
            <SelectItem value="level">Niveau</SelectItem>
            <SelectItem value="status">Statut</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={currentOrder} onValueChange={(value) => updateSort('order', value)}>
          <SelectTrigger className="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="desc">Décroissant</SelectItem>
            <SelectItem value="asc">Croissant</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
