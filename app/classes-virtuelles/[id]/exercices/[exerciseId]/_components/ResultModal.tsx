"use client";
import { useState } from "react";
import { Eye } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import QuillViewer from "@/components/QuillViewer";

type ResultModalProps = {
  result: string;
  triggerLabel?: string; // if provided, render a larger button with this label
  triggerClassName?: string;
  triggerVariant?: 'ghost' | 'outline' | 'secondary' | 'default';
};

export default function ResultModal({ result, triggerLabel, triggerClassName, triggerVariant = 'ghost' }: ResultModalProps) {
  const [open, setOpen] = useState(false);

  const renderTrigger = () => {
    const baseClass = triggerClassName || '';
    if (triggerLabel) {
      return (
        <Button
          variant={triggerVariant as any}
          size="sm"
          onClick={() => setOpen(true)}
          className={`${baseClass} w-full flex items-center justify-center gap-2`}
        >
          <Eye className="w-4 h-4 text-primary" />
          <span>{triggerLabel}</span>
        </Button>
      );
    }

    return (
      <Button
        variant="ghost"
        size="icon"
        aria-label="Voir le résultat"
        onClick={() => setOpen(true)}
        className={`border border-primary/30 hover:bg-primary/10 ${baseClass}`}
      >
        <Eye className="w-5 h-5 text-primary" />
      </Button>
    );
  };

  return (
    <>
      {renderTrigger()}
      <Dialog open={open} onOpenChange={setOpen}>
        {/* Dialog taking ~90% of viewport for a comfortable reading experience */}
        <DialogContent className="max-w-[90vw] w-[90vw] h-[90vh] max-h-[90vh] p-0 overflow-hidden">
          <div className="flex flex-col h-full">
            <DialogHeader className="px-6 py-4 border-b border-muted/10">
              <DialogTitle>Résultat / Correction</DialogTitle>
            </DialogHeader>

            <div className="p-6 overflow-auto grow prose max-w-none text-muted-foreground">
              {result ? (
                <QuillViewer html={result} className="prose max-w-none text-muted-foreground" />
              ) : (
                <div className="text-sm">Aucune correction disponible.</div>
              )}
            </div>

            <div className="p-4 border-t border-muted/10">
              <DialogClose asChild>
                <Button className="w-full" variant="outline">
                  Fermer
                </Button>
              </DialogClose>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}