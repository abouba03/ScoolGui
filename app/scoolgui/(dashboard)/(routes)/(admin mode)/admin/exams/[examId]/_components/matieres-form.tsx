"use client";

import * as z from "zod";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, PlusCircle } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Matiere, Examen } from "@prisma/client";
import { MatieresList } from "./matieres-list";
import { useRouter } from "next/navigation";

interface MatiereFormProps {
  initialData: Examen & { matieres: Matiere[] };
  examId: string;
}

const formSchema = z.object({
  nom: z.string().min(1, { message: "Le nom de la matière est obligatoire." }),
});

export const MatiereForm = ({ initialData, examId }: MatiereFormProps) => {
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const router = useRouter();

  const toggleCreating = () => {
    setIsCreating((current) => !current);
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nom: "",
    },
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await axios.post(`/api/examens/${examId}/matieres`, values);
      toast.success("Matière ajoutée avec succès !");
      toggleCreating();
      window.location.reload();
    } catch (error) {
      console.error("Erreur lors de l'ajout de la matière :", error);
      toast.error("Une erreur est survenue.");
    }
  };

  const onEdit = (matiereId: string) => {
    // Redirection vers la page d'édition pour une matière spécifique
    router.push(`/scoolgui/admin/exams/${examId}/matieres/${matiereId}`);
  };

  return (
    <div className="relative mt-6 border bg-primary/10 rounded-md p-4">
      {isUpdating && (
        <div className="absolute h-full w-full bg-slate-500/20 top-0 right-0 rounded-md flex items-center justify-center">
          <Loader2 className="animate-spin h-6 w-6 text-sky-700" />
        </div>
      )}
      <div className="font-medium flex items-center justify-between">
        Matières de l&apos;examen
        <Button onClick={toggleCreating} variant="ghost">
          {isCreating ? (
            <> Annuler</>
          ) : (
            <>
              <PlusCircle className="h-4 w-4 mr-2" />
              Ajouter une matière
            </>
          )}
        </Button>
      </div>

      {isCreating && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="nom"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      disabled={isSubmitting}
                      placeholder="Nom de la matière"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button disabled={!isValid || isSubmitting} type="submit">
              Créer
            </Button>
          </form>
        </Form>
      )}

      {!isCreating && (
        <MatieresList onEdit={onEdit} items={initialData.matieres || []} />
      )}
    </div>
  );
};
