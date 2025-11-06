"use client";
import { useState } from "react";
import { Eye } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type PdfModalProps = {
  fileUrl?: string;
  triggerLabel?: string;
  triggerClassName?: string;
  triggerVariant?: 'ghost' | 'outline' | 'secondary' | 'default';
};

export default function PdfModal({ fileUrl, triggerLabel, triggerClassName, triggerVariant = 'ghost' }: PdfModalProps) {
  const [open, setOpen] = useState(false);

  // Ajoute #toolbar=0 pour masquer la barre d’outils (Chrome/Edge)
  const pdfUrl = fileUrl ? `${fileUrl}#toolbar=0` : "";

  const renderTrigger = () => {
    const base = triggerClassName || '';
    if (triggerLabel) {
      return (
        <Button
          variant={triggerVariant as any}
          size="sm"
          onClick={() => setOpen(true)}
          className={`${base} w-full flex items-center justify-center gap-2`}
          disabled={!fileUrl}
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
        aria-label="Voir la correction PDF"
        onClick={() => setOpen(true)}
        className={`border border-primary/30 hover:bg-primary/10 ${base}`}
        disabled={!fileUrl}
      >
        <Eye className="w-5 h-5 text-primary" />
      </Button>
    );
  };

  return (
    <>
      {renderTrigger()}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl w-full p-0">
          <DialogHeader className="px-6 pt-6">
            <DialogTitle>Correction PDF</DialogTitle>
          </DialogHeader>
          <div className="px-6 pb-6">
            {fileUrl ? (
              <iframe
                src={pdfUrl}
                title="Correction PDF"
                className="w-full h-[60vh] rounded border"
                style={{ minHeight: 350 }}
                allow="autoplay"
              />
            ) : (
              <div className="text-muted-foreground py-8 text-center">
                Aucun fichier PDF disponible.
              </div>
            )}
            <DialogClose asChild>
              <Button className="mt-4 w-full" variant="outline">
                Fermer
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}