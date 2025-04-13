"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { formatPrice } from "@/lib/format";

const formSchema = z.object({
  price: z
    .union([z.number(), z.null()])
    .refine((value) => value === null || value >= 0, {
      message: "Le prix doit être un nombre positif ou null pour les cours gratuits.",
    }),
  isFree: z.boolean(),
});

interface PriceFormProps {
  initialData: { price: number | null,
    isFree: boolean
   };
  courseId: string;
}

export const PriceForm = ({ initialData, courseId }: PriceFormProps) => {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false); // Affiche le résultat par défaut

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      price: initialData.price ?? null, // Par défaut, cours gratuit si aucune donnée initiale
      isFree: initialData.isFree === true,
    },
  });

  const handleFreeToggle = (isFree: boolean) => {
    form.setValue("isFree", isFree);
    form.setValue("price", isFree ? null : 1000); // Définir un prix par défaut si ce n'est plus gratuit
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await axios.patch(`/api/courses/${courseId}`, values);
      toast.success("Cours mis à jour avec succès !");
      router.refresh();
      setIsEditing(false); // Quitter le mode édition après succès
    } catch (error) {
      console.error("Erreur lors de la mise à jour :", error);
      toast.error("Erreur lors de la mise à jour du cours.");
    }
  };

  return (
    <Form {...form}>
      {isEditing ? (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          {/* Case à cocher pour rendre le cours gratuit */}
          <div className="flex items-center gap-x-2">
            <input
              type="checkbox"
              checked={form.watch("isFree")}
              onChange={(e) => handleFreeToggle(e.target.checked)}
              id="isFree"
            />
            <label htmlFor="isFree" className="text-sm">
              Rendre ce cours gratuit
            </label>
          </div>

          {/* Champ de saisie pour le prix */}
          {!form.watch("isFree") && (
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Fixez un prix pour votre cours"
                      value={field.value === null ? "" : field.value.toString()} // Convertir null en chaîne vide
                      onChange={(e) =>
                        field.onChange(e.target.value ? parseFloat(e.target.value) : null) // Convertir chaîne vide en null
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Boutons d'action */}
          <div className="flex gap-x-2">
            <Button type="submit">Enregistrer</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditing(false)}
            >
              Annuler
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-2 mt-4">
          {/* Affichage du prix ou message pour un cours gratuit */}
          {form.getValues("isFree") ? (
            <p>Ce cours est actuellement <strong>gratuit</strong>.</p>
          ) : (
            <p>
              Le prix actuel de ce cours est de : <strong>{formatPrice(form.getValues("price") || 0)}</strong>
            </p>
          )}

          {/* Bouton pour activer l'édition */}
          <Button variant="outline" onClick={() => setIsEditing(true)}>
            Modifier
          </Button>
        </div>
      )}
    </Form>
  );
};
