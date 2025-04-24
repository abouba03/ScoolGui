"use client";

import { Category } from "@prisma/client";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { CategoryItem } from "./category-item";
import qs from "query-string";

interface CategoriesProps {
  items: Category[];
}

export const Categories = ({ items }: CategoriesProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const currentCategoryId = searchParams.get("categoryId");
  const selectedCategory = items.find(item => item.id === currentCategoryId);

  const handleClearCategory = () => {
    const url = qs.stringifyUrl({
      url: pathname,
      query: {
        ...Object.fromEntries(searchParams.entries()),
        categoryId: null,
      }
    }, { skipNull: true });

    router.push(url);
  };

  return (
    <div className="flex items-center gap-x-4">
      {/* Bouton Ouvrir le menu */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <button className="flex items-center gap-x-2 px-4 py-2 text-sm font-medium border border-border rounded-md shadow-sm hover:bg-accent hover:text-accent-foreground transition">
            <Menu className="w-4 h-4" />
            Catégories
          </button>
        </SheetTrigger>

        {/* Panneau latéral avec les catégories */}
        <SheetContent
          side="left"
          className="w-[320px] sm:w-[320px] p-4 overflow-x-auto bg-background text-foreground"
        >
          <h2 className="text-lg font-semibold mb-4">Toutes les catégories</h2>
          <div className="grid gap-2">
            {items.map(item => (
              <CategoryItem
                key={item.id}
                label={item.name}
                value={item.id}
                onSelect={() => setIsOpen(false)}
              />
            ))}
          </div>
        </SheetContent>
      </Sheet>

      {/* Badge catégorie sélectionnée */}
      {selectedCategory && (
        <div className="flex items-center px-3 py-1 rounded-full border text-sm bg-accent text-accent-foreground border-border max-w-[240px] truncate">
          <span className="truncate">{selectedCategory.name}</span>
          <button
            onClick={handleClearCategory}
            className="ml-2 text-primary hover:text-destructive transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};