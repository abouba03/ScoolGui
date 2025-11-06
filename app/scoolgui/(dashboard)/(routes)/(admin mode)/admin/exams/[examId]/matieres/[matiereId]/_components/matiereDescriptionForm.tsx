"use client";

import * as z from "zod";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useState } from "react";
import toast from "react-hot-toast";
import { Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import Editor from "@/components/editor";  // Importation du composant Editor
import QuillViewer from "@/components/QuillViewer";

interface MatiereDescriptionFormProps {
  initialData: {
    description: string | null;
  };
  examId: string;
  matiereId: string;
}

const formSchema = z.object({
  description: z.string().min(1, { message: "La description est obligatoire." }),
});

export const MatiereDescriptionForm = ({
  initialData,
  examId,
  matiereId,
}: MatiereDescriptionFormProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentDescription, setCurrentDescription] = useState(initialData.description || "");

  const toggleEdit = () => setIsEditing((current) => !current);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: currentDescription,
    },
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const response = await axios.patch(`/api/examens/${examId}/matieres/${matiereId}`, values);
      setCurrentDescription(response.data.description); // Met à jour la description actuelle
      toast.success("Description mise à jour avec succès !");
      toggleEdit();
    } catch (error) {
      console.error("Erreur lors de la mise à jour :", error);
      toast.error("Une erreur est survenue.");
    }
  };

  return (
    <div className="mt-6 border bg-primary/10 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Description de la matière
        <Button onClick={toggleEdit} variant="ghost">
          {isEditing ? "Annuler" : <><Pencil className="h-4 w-4 mr-1" /> Modifier</>}
        </Button>
      </div>
      {!isEditing && (
        <QuillViewer
          html={currentDescription || "<p>Aucune description définie.</p>"}
          className={cn(
            "text-sm mt-2",
            !currentDescription && "text-slate-500 italic"
          )}
        />
      )}
      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    {/* Utilisation de l'éditeur ici */}
                    <Editor
                      value={field.value} // Liaison avec Quill
                      onChange={(value) => field.onChange(value)} // Mise à jour du champ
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
