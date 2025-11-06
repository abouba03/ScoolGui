"use client";

import * as z from "zod";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import Editor from "@/components/editor"; // Importation du composant Editor
import QuillViewer from "@/components/QuillViewer";

interface DescriptionFormProps {
  examId: string;
  initialData: { description?: string };
}

// Validation avec Zod
const formSchema = z.object({
  description: z.string().min(1, {
    message: "La description est obligatoire",
  }),
});

export const DescriptionForm = ({ examId, initialData }: DescriptionFormProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();

  const toggleEdit = () => setIsEditing((current) => !current);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: initialData.description || "",
    },
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await axios.patch(`/api/examens/${examId}`, values);
      toast.success("Description mise à jour !");
      toggleEdit();
      router.refresh();
    } catch (error) {
      console.error("Erreur lors de la mise à jour :", error);
      toast.error("Une erreur est survenue.");
    }
  };

  return (
    <div className="mt-6 border bg-primary/10 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Description de l&apos;examen
        <Button onClick={toggleEdit} variant="ghost">
          {isEditing ? "Annuler" : <><Pencil className="h-4 w-4 mr-2" /> Modifier</>}
        </Button>
      </div>
      {!isEditing && (
        <QuillViewer
          html={initialData.description || "<p>Aucune description</p>"}
          className={cn("text-sm mt-2", !initialData.description && "text-slate-500 italic")}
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
                    <Editor
                      value={field.value} // Liaison avec Quill
                      onChange={(value) => field.onChange(value)} // Mise à jour du champ
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex items-center gap-x-2">
              <Button disabled={!isValid || isSubmitting} type="submit">
                Enregistrer
              </Button>
            </div>
          </form>
        </Form>
      )}
    </div>
  );
};
