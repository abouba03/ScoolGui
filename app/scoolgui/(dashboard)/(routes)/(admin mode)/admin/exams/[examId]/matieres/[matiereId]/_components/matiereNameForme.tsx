"use client";

import * as z from "zod";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useState } from "react";
import toast from "react-hot-toast";
import { Pencil } from "lucide-react";

interface MatiereNameFormProps {
  initialData: {
    nom: string;
  };
  examId: string;
  matiereId: string;
}

const formSchema = z.object({
  nom: z.string().min(1, { message: "Le nom est obligatoire." }),
});

export const MatiereNameForm = ({
  initialData,
  examId,
  matiereId,
}: MatiereNameFormProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentName, setCurrentName] = useState(initialData.nom); // État local pour gérer le nom

  const toggleEdit = () => setIsEditing((current) => !current);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { nom: currentName },
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const response = await axios.patch(`/api/examens/${examId}/matieres/${matiereId}`, values);
      setCurrentName(response.data.nom); // Met à jour l'état local avec la nouvelle valeur
      toast.success("Nom de la matière mis à jour avec succès !");
      toggleEdit();
    } catch (error) {
      console.error("Erreur lors de la mise à jour :", error);
      toast.error("Une erreur est survenue.");
    }
  };

  return (
    <div className="mt-6 border bg-primary/10 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Nom de la matière
        <Button onClick={toggleEdit} variant="ghost">
          {isEditing ? "Annuler" : <><Pencil className="h-4 w-4 mr-1" /> Modifier</>}
        </Button>
      </div>
      {!isEditing && (
        <p className="text-sm mt-2">{currentName || "Aucun nom défini."}</p>
      )}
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
                      placeholder="Entrez le nouveau nom de la matière"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button disabled={!isValid || isSubmitting} type="submit">
              Enregistrer
            </Button>
          </form>
        </Form>
      )}
    </div>
  );
};
