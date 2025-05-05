"use client";

import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import Image from "next/image";

interface CourseEnrollButtonProps {
  price: number | null;
  isFree: boolean;
  courseId: string;
}

export const CourseEnrollButton = ({
  price,
  isFree,
  courseId,
}: CourseEnrollButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleFreeEnroll = async () => {
    try {
      setIsLoading(true);
      await axios.post(`/api/courses/${courseId}/free-enroll`);
      toast.success("✅ Inscription réussie !");
      window.location.reload();
    } catch {
      toast.error("Une erreur est survenue.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStripeEnroll = async () => {
    try {
      setIsLoading(true);
      const response = await axios.post(`/api/courses/${courseId}/checkout`);
      window.location.assign(response.data.url);
    } catch {
      toast.error("Erreur de redirection vers Stripe.");
    } finally {
      setIsLoading(false);
    }
  };

  const openWhatsApp = () => {
    const message = encodeURIComponent(
      `Bonjour, je souhaite acheter le cours avec l'identifiant : ${courseId}`
    );
    window.open(`https://wa.me/224620000000?text=${message}`, "_blank");
  };

  if (isFree) {
    return (
      <Button
        onClick={handleFreeEnroll}
        disabled={isLoading}
        size="sm"
        className="w-full md:w-auto"
      >
        S&apos;inscrire gratuitement
      </Button>
    );
  }

  return (
    <Dialog open={showModal} onOpenChange={setShowModal}>
      <DialogTrigger asChild>
        <Button disabled={isLoading} size="sm" className="w-full md:w-auto">
          S&apos;inscrire pour {formatPrice(price!)}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md text-center space-y-4 bg-background text-foreground">
        <h2 className="text-xl font-bold">Choisissez votre méthode de paiement</h2>
        <p className="text-sm text-muted-foreground">
          Vous pouvez payer directement via Stripe ou contacter notre équipe via WhatsApp pour un paiement manuel.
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
};