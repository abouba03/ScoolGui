"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { Course } from "@prisma/client";

// Schéma de validation avec Zod
const formSchema = z.object({
    categoryId: z.string().min(1, "Veuillez sélectionner une catégorie"),
});

type CategoryFormProps = {
    initialData: Course;
    courseId: string;
};

// Définition des catégories
const categories = [
    { id: "1", name: "Français" },
    { id: "2", name: "Mathématiques" },
    { id: "3", name: "Éducation civique et morale (ECM)" },
    { id: "4", name: "Sciences naturelles" },
    { id: "5", name: "Initiation aux langues locales" },
    { id: "6", name: "Lecture et écriture" },
    { id: "7", name: "Histoire" },
    { id: "8", name: "Géographie" },
    { id: "9", name: "Physique" },
    { id: "10", name: "Chimie" },
    { id: "11", name: "Sciences de la Vie et de la Terre (SVT)" },
    { id: "12", name: "Économie de base" },
    { id: "13", name: "Anglais" },
    { id: "14", name: "Arts plastiques" },
    { id: "15", name: "Philosophie" },
    { id: "16", name: "Sciences économiques" },
    { id: "17", name: "Biologie" },
    { id: "18", name: "Informatique" },
    { id: "19", name: "Gestion de l'entreprise" },
    { id: "20", name: "Techniques commerciales" },
    { id: "21", name: "Sciences sociales" },
    { id: "22", name: "Éducation physique et sportive (EPS)" },
];

type CategoryFormValues = z.infer<typeof formSchema>;


export function CategoryForm({initialData, courseId}: CategoryFormProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    // const courseId = searchParams.get("courseId");

    const [isSubmitting, setIsSubmitting] = useState(false);
    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            categoryId: initialData?.categoryId || "" 
        },
    });

    const onSubmit = async (values: CategoryFormValues) => {
        console.log("Formulaire soumis avec les valeurs :", values); // Ajoutez ceci pour vérifier le déclenchement
        setIsSubmitting(true);
        try {
            await axios.patch(`/api/courses/${courseId}`, values);
            toast.success("Catégorie mise à jour !");
            form.reset();
            router.refresh();
        } catch {
            toast.error("Échec de la mise à jour de la catégorie.");
        } finally {
            setIsSubmitting(false);
        }

        console.log(values)
    };
    

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Catégorie</FormLabel>
                            <FormControl>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger className="bg-background">
                                        <SelectValue placeholder="Sélectionnez une catégorie" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem key={category.id} value={category.name}>
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full"
                >
                    {isSubmitting ? "Enregistrement..." : "Enregistrer"}
                </Button>
            </form>
        </Form>
    );
}