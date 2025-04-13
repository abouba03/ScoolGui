"use client";

import * as z from "zod";
import axios from "axios";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Plus, Trash2, Pencil } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter } from "next/navigation";
import Editor from "@/components/editor"; // Importation du composant Editor
import DOMPurify from 'dompurify';


type Evaluation = {
    id: string;
    matiereId: string;
    nom: string;
    description: string;
    duree: number;
    questions: {
        text: string;
        type: string;
        points: number;
        options?: { text: string; isCorrect: boolean }[];
        isTrue?: boolean;
    }[];
};

const formSchema = z.object({
    title: z.string().min(1, { message: "Le titre est requis." }),
    description: z.string().optional(),
    duration: z.number().min(1, { message: "La durée doit être d'au moins 1 minute." }),
    questions: z
        .array(
            z.object({
                text: z.string().min(1, { message: "Le texte de la question est requis." }),
                type: z.enum(["QCM", "TRUE_FALSE", "AUDIO", "FICHIER"]),
                points: z.coerce.number().min(1, { message: "Les points doivent être d'au moins 1." }), // Conversion automatique
                options: z
                    .array(
                        z.object({
                            text: z.string().min(1, { message: "Le texte de l'option est requis." }),
                            isCorrect: z.boolean(),
                        })
                    )
                    .optional(),
                isTrue: z.boolean().optional(),
            })
        )
        .min(1, { message: "Ajoutez au moins une question." }),
});

export const EvaluationForm = ({ examId, matiereId }: { examId: string; matiereId: string }) => {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter(); // ✅ Récupérer l'instance du router

    const [existingEvaluation, setExistingEvaluation] = useState<Evaluation | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            description: "",
            duration: 30,
            questions: [
                {
                    text: "",
                    type: "QCM",
                    points: 1,
                    options: [], // Toujours un tableau
                    isTrue: undefined, // Initialise même pour les types non TRUE_FALSE
                },
            ],
        },
    });

    const { control, handleSubmit, reset, watch } = form;
    const { fields, append, remove } = useFieldArray({ control, name: "questions" });

    useEffect(() => {
        const fetchEvaluation = async () => {
            try {
                setIsLoading(true);
                const response = await axios.get(`/api/examens/${examId}/matieres/${matiereId}/evaluations`);
                const evaluations = response.data || [];
                if (evaluations.length > 0) {
                    const transformedEvaluation = {
                        ...evaluations[0],
                        title: evaluations[0].nom, // Ajoutez ceci pour inclure le titre
                        duration: evaluations[0].duree,
                        questions: evaluations[0].exercices.map((exercice: any) => ({
                            text: exercice.texte,
                            type: exercice.type,
                            points: exercice.points,
                            options: exercice.options?.map((option: any) => ({
                                text: option.texte || "", // Définit une chaîne vide par défaut
                                isCorrect: option.isCorrect || false, // Définit une valeur booléenne par défaut
                            })) || [], // Définit un tableau vide si undefined
                            isTrue: exercice.type === "TRUE_FALSE" ? exercice.isTrue : undefined,
                        })),
                    };
                    setExistingEvaluation(transformedEvaluation);
                    reset(transformedEvaluation);
                    setIsEditing(false);
                } else {
                    setExistingEvaluation(null);
                    setIsEditing(true);
                }
            } catch (error) {
                console.error("Erreur lors du chargement :", error);
                toast.error("Impossible de charger les évaluations.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchEvaluation();
    }, [examId, matiereId, reset]);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        const payload = {
            examId,
            matiereId,
            title: values.title,
            description: values.description || "",
            duration: values.duration,
            questions: values.questions.map((q) => ({
                text: q.text,
                type: q.type,
                points: q.points,
                isTrue: q.type === "TRUE_FALSE" ? q.isTrue : undefined,
                options: q.type === "QCM" ? q.options?.map((opt) => ({
                    text: opt.text,
                    isCorrect: opt.isCorrect,
                })) : undefined, // Options seulement pour QCM
            })),
        };

        try {
            setIsLoading(true);
            let updatedEvaluation: Evaluation | null = null;

            if (existingEvaluation) {
                const response = await axios.put(
                    `/api/examens/${examId}/matieres/${matiereId}/evaluations/${existingEvaluation.id}`,
                    payload
                );
                updatedEvaluation = response.data;
                toast.success("Évaluation mise à jour avec succès !");
            } else {
                const response = await axios.post(
                    `/api/examens/${examId}/matieres/${matiereId}/evaluations`,
                    payload
                );
                updatedEvaluation = response.data;
                toast.success("Évaluation créée avec succès !");
            }

            // Rafraîchir la page avec Next.js après soumission
            window.location.reload();

            // Mettez à jour l'état et réinitialisez le formulaire
            setExistingEvaluation(updatedEvaluation);

            if (updatedEvaluation) {
                reset({
                    ...updatedEvaluation,
                    questions: Array.isArray(updatedEvaluation.questions)
                        ? updatedEvaluation.questions.map((q) => ({
                            ...q,
                            type: q.type as "QCM" | "TRUE_FALSE" | "AUDIO" | "FICHIER", // Cast explicite
                        }))
                        : [],
                });
            }
            setIsEditing(false); // Bascule en mode prévisualisation
        } catch (error) {
            console.error("Erreur :", error);
            toast.error("Une erreur est survenue.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddOption = (index: number) => {
        const updatedOptions = [
            ...(watch(`questions.${index}.options`) || []),
            { text: "", isCorrect: false },
        ];
        form.setValue(`questions.${index}.options`, updatedOptions);
    };

    const handleRemoveOption = (index: number, optionIndex: number) => {
        const updatedOptions = watch(`questions.${index}.options`)?.filter((_, i) => i !== optionIndex) || [];
        form.setValue(`questions.${index}.options`, updatedOptions);
    };

    return (
        <div className="p-6 bg-primary/10 rounded-lg shadow-lg max-w-4xl mx-auto space-y-6">
            <h2 className="text-2xl font-bold text-center text-gray/10">
                {isEditing ? "Créer ou Modifier une Évaluation" : "Prévisualisation de l'Évaluation"}
            </h2>

            {!isEditing && existingEvaluation && (
                <div className="space-y-4">
                    <h3 className="text-xl font-semibold">Titre : {existingEvaluation.nom}</h3>
                    <div
                        className="prose" // Utilisez une classe comme "prose" pour styliser le contenu HTML
                        dangerouslySetInnerHTML={{
                            __html: existingEvaluation.description || "Aucune description définie.",
                        }}
                    />
                    <p>Durée : {existingEvaluation.duree} minutes</p>
                    <ul className="space-y-3">
                        {existingEvaluation?.questions?.length ? (
                            existingEvaluation.questions.map((q, idx) => (
                                <li key={idx} className="border rounded-lg p-4 bg-primary/10">
                                    <div
                                        className="prose flex gap-2 flex-col" // Utilisez une classe comme "prose" pour styliser le contenu HTML
                                        dangerouslySetInnerHTML={{
                                            __html: `<strong>Question ${idx + 1}:  </strong> ${q.text}`,
                                        }}
                                    />
                                    <p>Type : {q.type}</p>
                                    <p>Points : {q.points}</p>
                                    {q.type === "QCM" && (
                                        <div>
                                            <h4 className="font-semibold">Options :</h4>
                                            {q.options && q.options.length > 0 ? (
                                                <ul className="list-disc ml-4">
                                                    {q.options.map((opt, optIdx) => (
                                                        <li key={optIdx} className={opt.isCorrect ? "text-green-600" : ""}>
                                                            {/* Affichez le texte de l'option de manière sécurisée */}
                                                            <div dangerouslySetInnerHTML={{ __html: opt.text || "" }} />
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p className="text-gray/10">Aucune option disponible pour cette question.</p>
                                            )}
                                        </div>
                                    )}
                                    {q.type === "TRUE_FALSE" && <p>Réponse : {q.isTrue ? "Vrai" : "Faux"}</p>}
                                </li>
                            ))
                        ) : (
                            <p>Aucune question disponible.</p>
                        )}
                    </ul>

                    <Button onClick={() => setIsEditing(true)} className="mt-4">
                        <Pencil className="mr-2 h-4 w-4" />
                        Modifier Évaluation
                    </Button>
                </div>
            )}

            {isEditing && (
                <Form {...form}>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <FormField control={form.control} name="title" render={({ field }) => (
                            <FormItem>
                                <label className="block text-gray/10 text-lg">Titre</label>
                                <FormControl>
                                    <Input placeholder="Titre de l'évaluation" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />

                        <FormField control={form.control} name="description" render={({ field }) => (
                            <FormItem>
                                <label className="block text-gray/10 text-lg">Description</label>
                                <FormControl>
                                    <Editor
                                        value={field.value || ""}
                                        onChange={(value) => field.onChange(value)}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />

                        <FormField control={form.control} name="duration" render={({ field }) => (
                            <FormItem>
                                <label className="block text-gray/10 text-lg">Durée (en minutes)</label>
                                <FormControl>
                                    <Input
                                        type="number"
                                        min={1}
                                        placeholder="Durée"
                                        value={field.value}
                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />

                        <div className="space-y-6">
                            {fields.map((field, index) => (
                                <div key={field.id} className="p-6 bg-primary/10 border rounded-lg space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-xl font-semibold">Question {index + 1}</h3>
                                        <Button
                                            onClick={() => remove(index)} // Suppression de la question
                                            variant="destructive"
                                            type="button"
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Supprimer
                                        </Button>
                                    </div>

                                    <FormField control={form.control} name={`questions.${index}.text`} render={({ field }) => (
                                        <FormItem>
                                            <label className="block text-gray/10">Texte</label>
                                            <FormControl>
                                                <Editor
                                                    value={field.value}
                                                    onChange={(value) => field.onChange(value)}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />

                                    <FormField control={form.control} name={`questions.${index}.points`} render={({ field }) => (
                                        <FormItem>
                                            <label className="block text-gray/10">Points</label>
                                            <FormControl>
                                                <Input type="number" min={1} placeholder="Points" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />

                                    <FormField control={form.control} name={`questions.${index}.type`} render={({ field }) => (
                                        <FormItem>
                                            <label className="block text-gray/10">Type</label>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Type de question" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="QCM">QCM</SelectItem>
                                                    <SelectItem value="TRUE_FALSE">Vrai/Faux</SelectItem>
                                                    <SelectItem value="AUDIO">Audio</SelectItem>
                                                    <SelectItem value="FICHIER">Fichier</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )} />

                                    {watch(`questions.${index}.type`) === "QCM" && (
                                        <div className="mt-6 space-y-4">
                                            <h4 className="font-semibold text-gray/10">Options</h4>
                                            {(watch(`questions.${index}.options`) || []).map((option, optionIndex) => (
                                                <div key={optionIndex} className="flex items-center space-x-4">
                                                    <FormField
                                                        control={form.control}
                                                        name={`questions.${index}.options.${optionIndex}.text`}
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormControl>
                                                                    <Editor
                                                                        value={field.value || ""} // Utilise une chaîne vide si field.value est undefined
                                                                        onChange={(value) => field.onChange(value)}
                                                                    />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <Controller
                                                        control={form.control}
                                                        name={`questions.${index}.options.${optionIndex}.isCorrect`}
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormControl>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={field.value}
                                                                        onChange={(e) => field.onChange(e.target.checked)}
                                                                    />
                                                                </FormControl>
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <Button
                                                        onClick={() => handleRemoveOption(index, optionIndex)}
                                                        variant="destructive"
                                                        type="button"
                                                    >
                                                        <Trash2 />
                                                    </Button>
                                                </div>
                                            ))}
                                            <Button
                                                className="bg-primary/15"
                                                onClick={() => handleAddOption(index)} type="button" variant="ghost">
                                                <Plus /> Ajouter une option
                                            </Button>
                                        </div>
                                    )}

                                    {watch(`questions.${index}.type`) === "TRUE_FALSE" && (
                                        <div className="mt-6">
                                            <h4 className="font-semibold">Réponse</h4>
                                            <FormField control={form.control} name={`questions.${index}.isTrue`} render={({ field }) => (
                                                <div className="space-x-4">
                                                    <label>
                                                        <input
                                                            type="radio"
                                                            value="true"
                                                            checked={field.value === true}
                                                            onChange={() => field.onChange(true)}
                                                        />
                                                        Vrai
                                                    </label>
                                                    <label>
                                                        <input
                                                            type="radio"
                                                            value="false"
                                                            checked={field.value === false || field.value === undefined}
                                                            onChange={() => field.onChange(false)}
                                                        />
                                                        Faux
                                                    </label>
                                                </div>
                                            )} />
                                        </div>
                                    )}

                                    {watch(`questions.${index}.type`) === "AUDIO" && (
                                        <div className="mt-6">
                                            <h4 className="font-semibold text-gray/10">Enregistrement Audio</h4>
                                            <p>Cette question nécessite un enregistrement audio comme réponse.</p>
                                        </div>
                                    )}

                                    {watch(`questions.${index}.type`) === "FICHIER" && (
                                        <div className="mt-6">
                                            <h4 className="font-semibold text-gray/10">Enregistrement Fichier</h4>
                                            <p>Cette question nécessite un enregistrement un fichier comme réponse.</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                            <Button
                                onClick={() => append({ text: "", type: "QCM", points: 1, options: [] })}
                                type="button"
                                variant="ghost"
                            >
                                Ajouter une question
                            </Button>
                        </div>

                        <Button type="submit" className="w-full">
                            {isLoading ? "Chargement..." : "Soumettre l'évaluation"}
                        </Button>
                    </form>
                </Form>
            )}
        </div>
    );
};