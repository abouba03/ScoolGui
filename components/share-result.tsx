"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const publicUrl = "https://www.scoolgui.com/";

export function ShareResult({
  title,
  score,
  compact = false,
}: {
  title: string;
  score: number;
  compact?: boolean;
}) {
  const [notice, setNotice] = useState("");
  const message = `J'ai obtenu ${score}% au ${title} sur ScoolGui. À ton tour de relever le défi !`;
  const shareText = `${message} ${publicUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicUrl)}&quote=${encodeURIComponent(message)}`;

  async function copyShareText() {
    try {
      await navigator.clipboard.writeText(shareText);
      setNotice("Texte et lien copiés.");
    } catch {
      setNotice("La copie n’est pas disponible sur cet appareil.");
    }
  }

  async function shareToInstagram() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Mon résultat ScoolGui", text: message, url: publicUrl });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    await copyShareText();
    setNotice("Texte copié : colle-le dans ta story ou ta bio Instagram.");
  }

  async function shareMore() {
    if (!navigator.share) {
      await copyShareText();
      return;
    }

    try {
      await navigator.share({ title: "Mon résultat ScoolGui", text: message, url: publicUrl });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setNotice("Le partage n’a pas pu être ouvert.");
      }
    }
  }

  if (compact) {
    return (
      <div className="min-w-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Partager mon résultat"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Share2 className="h-4 w-4" />
              Partager
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="z-[100]">
            <DropdownMenuItem asChild>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Partager sur WhatsApp">
                <FaWhatsapp className="mr-2 h-4 w-4 text-[#25D366]" aria-hidden="true" /> WhatsApp
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href={facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Partager sur Facebook">
                <FaFacebookF className="mr-2 h-4 w-4 text-[#1877F2]" aria-hidden="true" /> Facebook
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => void shareToInstagram()} aria-label="Partager sur Instagram">
              <FaInstagram className="mr-2 h-4 w-4 text-[#E4405F]" aria-hidden="true" /> Instagram
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => void copyShareText()} aria-label="Copier le texte de partage">
              {notice.includes("copié") ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
              Copier le texte
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => void shareMore()} aria-label="Ouvrir les options de partage">
              <Share2 className="mr-2 h-4 w-4" /> Autres options
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {notice && <p role="status" className="mt-2 max-w-48 text-xs text-muted-foreground">{notice}</p>}
      </div>
    );
  }

  return (
    <section aria-label="Partager mon résultat" className="mt-5 border-t border-border pt-4">
      <p className="mb-3 text-sm font-semibold text-foreground">Partager mon résultat</p>
      <div className="flex flex-wrap gap-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Partager sur WhatsApp"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <FaWhatsapp className="h-4 w-4 text-[#25D366]" aria-hidden="true" /> WhatsApp
        </a>
        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Partager sur Facebook"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <FaFacebookF className="h-4 w-4 text-[#1877F2]" aria-hidden="true" /> Facebook
        </a>
        <button
          type="button"
          onClick={shareToInstagram}
          aria-label="Partager sur Instagram"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <FaInstagram className="h-4 w-4 text-[#E4405F]" aria-hidden="true" /> Instagram
        </button>
        <button
          type="button"
          onClick={copyShareText}
          aria-label="Copier le texte de partage"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {notice.includes("copié") ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          Copier
        </button>
        <button
          type="button"
          onClick={shareMore}
          aria-label="Ouvrir les options de partage"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Share2 className="h-4 w-4" /> Plus
        </button>
      </div>
      {notice && <p role="status" className="mt-2 text-xs text-muted-foreground">{notice}</p>}
    </section>
  );
}