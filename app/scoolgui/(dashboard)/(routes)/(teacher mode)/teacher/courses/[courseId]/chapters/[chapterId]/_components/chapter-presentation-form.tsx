"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage
} from "@/components/ui/form";

import { PlusCircle, Trash, Pencil } from "lucide-react";
import dynamic from "next/dynamic";

// Chargement dynamique de l'éditeur
const Editor = dynamic(() => import("@/components/editor"), { ssr: false });

const formSchema = z.object({
  slides: z.array(z.object({
    content: z.string().min(1, "Le contenu du slide est requis"),
  }))
});

type FormValues = z.infer<typeof formSchema>;

interface ChapterPresentationFormProps {
  initialData: {
    slideContent: any;
  };
  courseId: string;
  chapterId: string;
}

export const ChapterPresentationForm = ({
  initialData,
  courseId,
  chapterId
}: ChapterPresentationFormProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      slides: Array.isArray(initialData.slideContent)
        ? initialData.slideContent
        : [{ content: "<p></p>" }], // ✅ Important
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "slides"
  });

  const handleEditToggle = () => setIsEditing(!isEditing);

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      await axios.patch(`/api/courses/${courseId}/chapters/${chapterId}`, {
        slideContent: values.slides
      });
      toast.success("Présentation enregistrée !");
      setIsEditing(false);
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de l'enregistrement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 🧠 Fonction pour générer un extrait propre
  const getExcerpt = (html: string) => {
    const cleanText = html.replace(/<[^>]+>/g, "").trim();
    return cleanText.length > 80 ? cleanText.slice(0, 80) + "..." : cleanText;
  };

  return (
    <div className="mt-6 border bg-primary/10 rounded-md p-4">
      {!isEditing ? (
        <>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-lg">Présentation du chapitre</h3>
            <Button variant="outline" size="sm" onClick={handleEditToggle}>
              <Pencil className="h-4 w-4 mr-2" />
              Modifier
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Nombre total de slides : {fields.length}
          </p>
          <ul className="space-y-4">
            {fields.map((field, index) => (
              <li
                key={field.id}
                className="p-3 border border-primary/10 rounded-lg shadow-sm"
              >
                <div className="font-semibold mb-1">Slide {index + 1}</div>
                <div
                  className="text-sm opacity-70"
                  dangerouslySetInnerHTML={{
                    __html: getExcerpt(field.content),
                  }}
                />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {fields.map((field, index) => (
              <FormField
                key={field.id}
                control={form.control}
                name={`slides.${index}.content`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slide {index + 1}</FormLabel>
                    <FormControl>
                      <Editor value={field.value} onChange={field.onChange} />
                    </FormControl>
                    <FormMessage />
                    {fields.length > 1 && (
                      <div className="mt-2 text-right">
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => remove(index)}
                        >
                          <Trash className="h-4 w-4 mr-1" />
                          Supprimer
                        </Button>
                      </div>
                    )}
                  </FormItem>
                )}
              />
            ))}

            <div className="flex justify-between items-center gap-4 pt-4">
              <Button
                type="button"
                onClick={() => append({ content: "<p></p>" })} // Ajout de slide vide avec balise <p>
                variant="secondary"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Ajouter un slide
              </Button>
              <div className="flex gap-2">
                <Button type="submit" disabled={isSubmitting}>
                  Enregistrer
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleEditToggle}
                >
                  Annuler
                </Button>
              </div>
            </div>
          </form>
        </Form>
      )}
    </div>
  );
};
