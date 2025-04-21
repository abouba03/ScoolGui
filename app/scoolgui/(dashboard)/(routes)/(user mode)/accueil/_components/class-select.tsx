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
        const autresClasses = classes.filter(c => c.nom.toLowerCase() !== "autre");
        const classeAutre = classes.find(c => c.nom.toLowerCase() === "autre");
        
        return [
            ...autresClasses.sort((a, b) => a.nom.localeCompare(b.nom)),
            ...(classeAutre ? [classeAutre] : [])
        ];
    }, [classes]);

    const onClick = (id: string) => {
        const currentQuery = qs.parse(searchParams.toString());

        const query = {
            ...currentQuery,
            classId: id === currentClassId ? null : id
        };

        const url = qs.stringifyUrl({
            url: pathname,
            query
        }, { skipNull: true });

        router.push(url);
        setIsOpen(false);
    };

    const handleClearClass = () => {
        const currentQuery = qs.parse(searchParams.toString());
        const { classId, ...query } = currentQuery;

        const url = qs.stringifyUrl({
            url: pathname,
            query
        }, { skipNull: true });

        router.push(url);
    };

    const selectedClass = sortedClasses.find((classe) => classe.id === currentClassId);

    return (
        <div className="flex items-center gap-x-4">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                    <button className="flex items-center gap-x-2 px-4 py-2 text-sm font-medium border border-gray-300 rounded-md shadow-sm hover:opacity-50 transition">
                        <Menu className="w-4 h-4" />
                        Classes
                    </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[320px] sm:w-[320px] p-4 overflow-x-auto">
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
                                        ? "mt-4 pt-4 border-t" 
                                        : ""
                                }
                            />
                        ))}
                    </div>
                </SheetContent>
            </Sheet>

            {selectedClass && (
                <div className="flex items-center px-3 py-1 rounded-full border text-sm bg-blue-50 text-blue-700 border-blue-200 max-w-[240px] truncate">
                    <span className="truncate">{selectedClass.nom}</span>
                    <button
                        onClick={handleClearClass}
                        className="ml-2 text-blue-500 hover:text-red-500 transition"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
};