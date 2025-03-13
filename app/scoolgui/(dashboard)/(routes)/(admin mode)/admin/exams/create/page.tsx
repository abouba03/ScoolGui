"use client";

import * as z from "zod";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

// Constants
import { CLASSES } from "@/utils/constants";

// Validation Schema
const formulaireExamenSchema = z.object({
  nom: z.string().min(1, "Le nom de l'examen est obligatoire"),
  type: z.enum(["STANDART", "CEP", "BEPC", "BAC"], { required_error: "Le type d'examen est obligatoire" }),
  options: z.enum(["SM", "SE", "SS"]).optional(),
  classe: z.string().min(1, "La classe est obligatoire"),
});

// Form values type
type FormulaireExamenValeurs = z.infer<typeof formulaireExamenSchema>;

const PageCreerExamen = () => {
  const router = useRouter();

  // React Hook Form initialization
  const form = useForm<FormulaireExamenValeurs>({
    resolver: zodResolver(formulaireExamenSchema),
    defaultValues: {
      nom: "",
      type: "STANDART",
      options: undefined,
      classe: "",
    },
  });

  // Form state
  const { isSubmitting, isValid } = form.formState;

  // Submit handler
  const onSubmit = async (valeurs: FormulaireExamenValeurs) => {
    try {
      const response = await axios.post("/api/examens", valeurs); // Création de l'examen
      const createdExamId = response.data.id; // Récupération de l'ID de l'examen
      toast.success("Examen créé avec succès !");
      router.push(`/scoolgui/admin/exams/${createdExamId}`); // Redirection vers la page de l'examen
    } catch (error) {
      console.error("Erreur lors de la création de l'examen :", error);
      toast.error("Une erreur est survenue lors de la création.");
    }
  };
  

  return (
    <div className="max-w-5xl mx-auto flex flex-col items-center h-full p-6">
      <h1 className="text-2xl font-bold">Créer un nouvel examen</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 mt-8 w-full">
          {/* Nom de l'examen */}
          <FormField
            control={form.control}
            name="nom"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nom de l&apos;examen</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Ex : BAC 2024" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Type d'examen */}
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type d&apos;examen</FormLabel>
                <FormControl>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choisissez un type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="STANDART">STANDART</SelectItem>
                      <SelectItem value="CEP">CEP</SelectItem>
                      <SelectItem value="BEPC">BEPC</SelectItem>
                      <SelectItem value="BAC">BAC</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Classe */}
          <FormField
            control={form.control}
            name="classe"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Classe</FormLabel>
                <FormControl>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choisissez une classe" />
                    </SelectTrigger>
                    <SelectContent>
                      {CLASSES.map((classe) => (
                        <SelectItem key={classe} value={classe}>
                          {classe}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Options pour le BAC */}
          {form.watch("type") === "BAC" && (
            <FormField
              control={form.control}
              name="options"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Option (pour le BAC)</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || undefined}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choisissez une option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SM">Sciences Mathématiques (SM)</SelectItem>
                        <SelectItem value="SE">Sciences Expérimentales (SE)</SelectItem>
                        <SelectItem value="SS">Sciences Sociales (SS)</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Submit button */}
          <Button type="submit" disabled={!isValid || isSubmitting}>
            Créer l&apos;examen
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default PageCreerExamen;
