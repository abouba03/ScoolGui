"use client";

import * as z from "zod";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

interface TitleFormProps {
  initialData: {
    nom: string;
  };
  examId: string;
}

const formSchema = z.object({
  nom: z.string().min(1, {
    message: "Le titre est obligatoire",
  }),
});

export const TitleForm = ({ initialData, examId }: TitleFormProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null); // Pour gérer l'affichage d'une erreur
  const [currentData, setCurrentData] = useState(initialData); // Utilisation d'un état local pour les données de l'examen

  const toggleEdit = () => setIsEditing((current) => !current);
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: currentData, // Utilisation de l'état local
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      // Envoi des nouvelles données
      const response = await axios.patch(`/api/examens/${examId}`, values);
      toast.success("Examen mis à jour");

      // Mettre à jour l'état local avec les nouvelles données
      setCurrentData({ nom: response.data.nom }); // Mise à jour du nom

      toggleEdit();
      router.refresh();
    } catch (error) {
      // Gestion améliorée des erreurs
      console.error(error);
      setErrorMessage("Une erreur est survenue lors de la mise à jour du titre. Veuillez réessayer.");
    }
  };

  return (
    <div className="mt-6 border bg-primary/10 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Titre de l&apos;examen
        <Button onClick={toggleEdit} variant="ghost">
          {isEditing ? (
            <>Annuler</>
          ) : (
            <>
              <Pencil className="h-4 w-4 mr-2" />
              Modifier
            </>
          )}
        </Button>
      </div>
      {!isEditing && <p className="text-sm mt-2">{currentData.nom}</p>} {/* Affichage du nom mis à jour */}
      {isEditing && (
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
                      placeholder="Ex : BAC 2024"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}
            <Button disabled={!isValid || isSubmitting} type="submit">
              Enregistrer
            </Button>
          </form>
        </Form>
      )}
    </div>
  );
};
