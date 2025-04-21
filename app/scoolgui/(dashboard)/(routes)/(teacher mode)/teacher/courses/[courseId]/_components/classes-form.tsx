"use client"

import * as z from "zod";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import {
    Form, FormControl, FormField, FormItem, FormMessage
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { MultiSelect } from "./MultiSelect";

const formSchema = z.object({
  classeIds: z.array(z.string()).min(1, "Sélectionnez au moins une classe"),
});

interface ClassesFormProps {
  initialData: { classes: { id: string; nom: string }[] };
  courseId: string;
  options: { label: string; value: string }[];
}

export const ClassesForm = ({ initialData, courseId, options }: ClassesFormProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const toggleEdit = () => setIsEditing((current) => !current);
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      classeIds: initialData?.classes.map(cl => cl.id) || [],
    },
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await axios.patch(`/api/courses/${courseId}`, values);
      toast.success("Classes mises à jour !");
      toggleEdit();
      router.refresh();
    } catch {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const selectedLabels = initialData.classes.map(
    cl => options.find(opt => opt.value === cl.id)?.label || ""
  );

  return (
    <div className="mt-6 border bg-primary/10 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Classes disponibles
        <Button onClick={toggleEdit} variant="ghost">
          {isEditing ? "Annuler" : <><Pencil className="h-4 w-4 mr-2" /> Modifier</>}
        </Button>
      </div>

      {!isEditing && (
        <p className={cn("text-sm mt-2", selectedLabels.length === 0 && "text-slate-500 italic")}>
          {selectedLabels.length > 0 ? selectedLabels.join(", ") : "Aucune classe sélectionnée"}
        </p>
      )}

      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="classeIds"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <MultiSelect
                      options={options}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Choisir des classes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center gap-x-2">
              <Button disabled={!isValid || isSubmitting} type="submit">
                Sauvegarder
              </Button>
            </div>
          </form>
        </Form>
      )}
    </div>
  );
};
