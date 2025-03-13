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
  prix: z
    .union([z.number(), z.null()])
    .refine((value) => value === null || value >= 0, {
      message: "Le prix doit être un nombre positif ou null pour les examens gratuits.",
    }),
  isFree: z.boolean(),
});

interface PriceFormProps {
  initialData: { prix: number | null };
  examId: string;
}

export const PriceForm = ({ initialData, examId }: PriceFormProps) => {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prix: initialData.prix ?? null,
      isFree: initialData.prix === null,
    },
  });

  const handleFreeToggle = (isFree: boolean) => {
    form.setValue("isFree", isFree);
    form.setValue("prix", isFree ? null : 0);
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await axios.patch(`/api/examens/${examId}`, values);
      toast.success("Prix de l'examen mis à jour avec succès !");
      router.refresh();
      setIsEditing(false);
    } catch (error) {
      console.error("Erreur lors de la mise à jour :", error);
      toast.error("Erreur lors de la mise à jour du prix de l'examen.");
    }
  };

  return (
    <Form {...form}>
      {isEditing ? (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="flex items-center gap-x-2">
            <input
              type="checkbox"
              checked={form.watch("isFree")}
              onChange={(e) => handleFreeToggle(e.target.checked)}
              id="isFree"
            />
            <label htmlFor="isFree" className="text-sm">
              Rendre cet examen gratuit
            </label>
          </div>

          {!form.watch("isFree") && (
            <FormField
              control={form.control}
              name="prix"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      type="number"
                      step="1"
                      placeholder="Fixez un prix pour votre examen"
                      value={field.value === null ? "" : field.value.toString()}
                      onChange={(e) =>
                        field.onChange(e.target.value ? parseFloat(e.target.value) : null)
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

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
          {form.getValues("isFree") ? (
            <p>Cet examen est actuellement <strong>gratuit</strong>.</p>
          ) : (
            <p>
              Le prix actuel de cet examen est : <strong>{formatPrice(form.getValues("prix") || 0)}</strong>
            </p>
          )}

          <Button variant="outline" onClick={() => setIsEditing(true)}>
            Modifier
          </Button>
        </div>
      )}
    </Form>
  );
};
