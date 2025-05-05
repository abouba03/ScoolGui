"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import toast from "react-hot-toast";

export default function PayButton({
  examenId,
  isFree = false,
  prix,
}: {
  examenId: string;
  isFree?: boolean;
  prix: number;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleStripeCheckout = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/examens/${examenId}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) throw new Error("Erreur Stripe");

      const { url } = await response.json();
      window.location.href = url;
    } catch (err) {
      toast.error("Erreur lors du paiement.");
    } finally {
      setIsLoading(false);
    }
  };

  const openWhatsApp = () => {
    const message = encodeURIComponent(
      `Bonjour, je souhaite acheter l'examen avec l'identifiant : ${examenId}`
    );
    window.open(`https://wa.me/79877572695?text=${message}`, "_blank");
  };

  if (isFree) {
    return (
      <Button className="w-full bg-green-600 hover:bg-green-700" size="sm">
        🎯 Voir les matières
      </Button>
    );
  }

  return (
    <Dialog open={showModal} onOpenChange={setShowModal}>
      <DialogTrigger asChild>
        <Button
          className="w-full bg-red-600 hover:bg-red-700"
          disabled={isLoading}
          size="sm"
        >
          {isLoading ? "Chargement..." : `💳 Payer ${prix} GNF`}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md text-center my-10space-y-4 bg-background text-foreground">
        <h2 className="text-xl font-bold">Choisissez votre méthode de paiement</h2>
        <p className="text-sm text-muted-foreground">
          Vous pouvez payer directement par carte ou nous contacter via WhatsApp pour un paiement manuel.
        </p>

        <div className="flex flex-col space-y-3">
          <Button
            variant="default"
            onClick={() => {}}
            disabled
            className="opacity-50 cursor-not-allowed"
          >
            💳 Payer par carte bancaire
          </Button>

          <Button
            variant="secondary"
            onClick={openWhatsApp}
            disabled={isLoading}
          >
            📲 Faire une demande via WhatsApp
          </Button>
        </div>

        <div className="rounded-lg overflow-hidden mt-4">
          <Image
            src="/images/paiement-steps.png"
            alt="Instructions WhatsApp"
            width={400}
            height={300}
            className="rounded-md object-cover mx-auto"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
