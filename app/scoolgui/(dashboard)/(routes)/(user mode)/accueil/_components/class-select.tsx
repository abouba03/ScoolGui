"use client";

import { useState, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import qs from "query-string";
import { ClassItem } from "./class-item";

interface ClassSelectProps {
  classes: { id: string; nom: string }[];
}

export const ClassSelect = ({ classes }: ClassSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const currentClassId = searchParams.get("classId");

  const sortedClasses = useMemo(() => {
    const order = [
      "6ème", "7ème", "8ème", "9ème", "10ème",
      "11ème SE", "11ème SM", "11ème SS",
      "12ème SE", "12ème SM", "12ème SS",
      "Terminal SE", "Terminal SM", "Terminal SS"
    ];

    const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const main = classes.filter(c => normalize(c.nom).toLowerCase() !== "autre");
    const autre = classes.find(c => normalize(c.nom).toLowerCase() === "autre");

    main.sort((a, b) => {
      const indexA = order.findIndex(o => normalize(o) === normalize(a.nom));
      const indexB = order.findIndex(o => normalize(o) === normalize(b.nom));
      return indexA - indexB;
    });

    return autre ? [...main, autre] : main;
  }, [classes]);

  const onClick = (id: string) => {
    const currentQuery = qs.parse(searchParams.toString());
    const query = { ...currentQuery, classId: id === currentClassId ? null : id };
    const url = qs.stringifyUrl({ url: pathname, query }, { skipNull: true });
    router.push(url);
    setIsOpen(false);
  };

  const handleClearClass = () => {
    const currentQuery = qs.parse(searchParams.toString());
    const { classId, ...query } = currentQuery;
    const url = qs.stringifyUrl({ url: pathname, query }, { skipNull: true });
    router.push(url);
  };

  const selectedClass = sortedClasses.find(c => c.id === currentClassId);

  return (
    <div className="flex items-center gap-x-4">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            className="flex items-center gap-x-2 px-4 py-2 text-sm border-border shadow-sm hover:bg-accent hover:text-accent-foreground"
          >
            <Menu className="w-4 h-4" />
            Classes
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[320px] sm:w-[320px] p-4 overflow-x-auto bg-background text-foreground">
          <h2 className="text-lg font-semibold mb-4">Toutes les classes</h2>
          <div className="grid gap-2">
            {sortedClasses.map((classe, index) => (
              <ClassItem
                key={classe.id}
                label={classe.nom}
                value={classe.id}
                isSelected={currentClassId === classe.id}
                onSelect={onClick}
                className={
                  classe.nom.toLowerCase() === "autre" && index > 0
                    ? "mt-4 pt-4 border-t border-border"
                    : ""
                }
              />
            ))}
          </div>
        </SheetContent>
      </Sheet>

      {selectedClass && (
        <div className="flex items-center px-3 py-1 rounded-full border text-sm bg-accent text-accent-foreground border-border max-w-[240px] truncate">
          <span className="truncate">{selectedClass.nom}</span>
          <button
            onClick={handleClearClass}
            className="ml-2 text-primary hover:text-destructive transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};