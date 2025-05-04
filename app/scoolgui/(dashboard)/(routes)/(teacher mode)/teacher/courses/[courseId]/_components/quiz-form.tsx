"use client";

import axios from "axios";
import toast from "react-hot-toast";
import { useForm, useFieldArray } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Pencil, Trash2, Plus } from "lucide-react";

// Schéma de validation Zod
const formSchema = z.object({
  title: z.string().min(1, { message: "Le titre est requis." }),
  description: z.string().optional(),
  questions: z
    .array(
      z.object({
        text: z.string().min(1, { message: "La question est requise." }),
        questionType: z.enum(["multiple", "trueFalse"]),
        isTrue: z.boolean().optional(),
        options: z
          .array(
            z.object({
              text: z.string().min(1, { message: "Le texte de l'option est requis." }),
              isCorrect: z.boolean(),
              feedback: z.string().optional(),
            })
          )
          .optional(),
        points: z.preprocess(
          (val) => Number(val),
          z.number().min(1, { message: "Veuillez indiquer un nombre de points valide." })
        ),
      })
    )
    .min(1, { message: "Ajoutez au moins une question." }),
});

// Étendre le type pour inclure `id`
type QuizWithId = z.infer<typeof formSchema> & { id: string };

interface QuizFormProps {
  courseId: string;
}

type LoadedQuiz = {
  id: string;
  title: string;
  description?: string;
  questions: {
    text: string;
    questionType: "multiple" | "trueFalse";
    points: number;
    isTrue?: boolean;
    answers: {
      text: string;
      isCorrect: boolean;
      feedback?: string;
    }[];
  }[];
};

export const QuizForm = ({ courseId }: QuizFormProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [existingQuiz, setExistingQuiz] = useState<LoadedQuiz | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Charger le quiz existant au démarrage
  useEffect(() => {
    const loadExistingQuiz = async () => {
      try {
        const response = await axios.get(`/api/courses/${courseId}/quizzes`);
        if (response.data) {
          setExistingQuiz(response.data); // Charger les données du quiz existant
        }
      } catch (error) {
        console.error("Erreur lors de la récupération du quiz :", error);
      }
    };

    loadExistingQuiz();
  }, [courseId]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: existingQuiz || {
      title: "",
      description: "",
      questions: [{ text: "", questionType: "multiple", options: [], points: 1 }],
    },
    mode: "onBlur",
  });

  // Synchroniser les valeurs du formulaire si un quiz existant est chargé
  useEffect(() => {
    if (existingQuiz) {
      form.reset({
        title: existingQuiz.title,
        description: existingQuiz.description || "",
        questions: existingQuiz.questions.map((q) => ({
          text: q.text,
          questionType: q.questionType,
          isTrue:
            q.questionType === "trueFalse"
              ? q.answers.find((a) => a.text === "Vrai")?.isCorrect ?? undefined
              : undefined,
          options: q.answers?.map((a) => ({
            text: a.text,
            isCorrect: a.isCorrect,
            feedback: a.feedback || "",
          })) || [],
          points: q.points,
        })),
      });
    }
  }, [existingQuiz, form]);

  const { fields: questionFields, append: appendQuestion, remove: removeQuestion } =
    useFieldArray({
      control: form.control,
      name: "questions",
    });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    try {
      if (existingQuiz) {
        // Mettre à jour un quiz existant
        await axios.put(`/api/courses/${courseId}/quizzes/${existingQuiz.id}`, values);
        toast.success("Quiz mis à jour avec succès !");
      } else {
        // Créer un nouveau quiz
        await axios.post(`/api/courses/${courseId}/quizzes`, values);
        toast.success("Quiz créé avec succès !");
      }
      setIsEditing(false);
      // Actualiser les données localement après modification
      const updatedQuiz = await axios.get(`/api/courses/${courseId}/quizzes`);
      setExistingQuiz(updatedQuiz.data);
    } catch (error) {
      console.error("Erreur lors de la soumission :", error);
      toast.error("Une erreur s'est produite. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="mt-6 border bg-primary/10 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        {existingQuiz ? "Modifier le quiz" : "Créer un quiz"}
        {!isEditing && (
          <>
            {existingQuiz ? (
              <Button onClick={() => setIsEditing(true)} variant="ghost">
                <Pencil className="h-4 w-4 mr-2" />
                Modifier le quiz
              </Button>
            ) : (
              <Button onClick={() => setIsEditing(true)} variant="ghost">
                <Plus className="h-4 w-4 mr-2" />
                Créer un quiz
              </Button>
            )}
          </>
        )}
      </div>

      {/* Afficher les détails si un quiz existe et que l'utilisateur n'est pas en mode édition */}
      {/* Visualisation du quiz */}
      {!isEditing && existingQuiz && (
        <div className="mt-4">
          <h3 className="text-lg font-semibold">{existingQuiz.title}</h3>
          <p>{existingQuiz.description}</p>
          <ul className="mt-2 space-y-2">
            {existingQuiz.questions.map((q, idx) => (
              <li key={idx} className="border p-4 rounded-md bg-primary/10">
                <p className="font-semibold text-primary">
                  Question {idx + 1}: {q.text}
                </p>
                <p className="text-sm text-primary">
                  Type : {q.questionType === "multiple" ? "Choix multiples" : "Vrai/Faux"}
                </p>
                <p className="text-sm text-primary">Points : {q.points}</p>

                {q.questionType === "multiple" && q.answers && (
                  <div className="mt-2">
                    <p className="font-semibold text-primary">Options :</p>
                    <ul className="list-disc ml-6">
                      {q.answers.map((opt, optIdx) => (
                        <li
                          key={optIdx}
                          className={opt.isCorrect ? "text-green-600 font-semibold" : "text-primary"}
                        >
                          {opt.text}
                          {opt.isCorrect && " (Correct)"}
                          {opt.feedback && ` - Feedback: ${opt.feedback}`}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}


                {q.questionType === "trueFalse" && q.answers && (
                  <p className="text-sm text-primary">
                    Réponse correcte :
                    <span className="font-semibold">
                      {" "}
                      {q.answers.find((a) => a.isCorrect)?.text === "Vrai" ? "Vrai" : "Faux"}
                    </span>
                  </p>
                )}

              </li>
            ))}
          </ul>
        </div>
      )}


      {/* Formulaire pour la modification ou création */}
      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input disabled={isLoading} placeholder="Titre du quiz" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea disabled={isLoading} placeholder="Description du quiz" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {questionFields.map((question, questionIndex) => (
              <div key={question.id} className="space-y-4 border p-4 rounded-md">
                <FormField
                  control={form.control}
                  name={`questions.${questionIndex}.text`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          disabled={isLoading}
                          placeholder={`Question ${questionIndex + 1}`}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`questions.${questionIndex}.questionType`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <select {...field} disabled={isLoading} className="form-select">
                          <option value="multiple">Choix multiples</option>
                          <option value="trueFalse">Vrai/Faux</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {form.watch(`questions.${questionIndex}.questionType`) === "multiple" && (
                  <div className="space-y-2">
                    {(form.watch(`questions.${questionIndex}.options`) || []).map((_, optionIndex) => (
                      <div key={optionIndex} className="flex items-center gap-x-2">
                        <FormField
                          control={form.control}
                          name={`questions.${questionIndex}.options.${optionIndex}.text`}
                          render={({ field }) => (
                            <FormItem className="flex-1">
                              <FormControl>
                                <Input
                                  disabled={isLoading}
                                  placeholder={`Option ${optionIndex + 1}`}
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`questions.${questionIndex}.options.${optionIndex}.isCorrect`}
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <input
                                  type="checkbox"
                                  checked={field.value}
                                  onChange={field.onChange}
                                  name={field.name}
                                  ref={field.ref}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            form.setValue(
                              `questions.${questionIndex}.options`,
                              form
                                .watch(`questions.${questionIndex}.options`)?.filter((_, idx) => idx !== optionIndex) || []
                            )
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() =>
                        form.setValue(
                          `questions.${questionIndex}.options`,
                          [
                            ...(form.watch(`questions.${questionIndex}.options`) || []),
                            { text: "", isCorrect: false, feedback: "" },
                          ]
                        )
                      }
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Ajouter une option
                    </Button>
                  </div>
                )}
                {form.watch(`questions.${questionIndex}.questionType`) === "trueFalse" && (
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name={`questions.${questionIndex}.isTrue`}
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex gap-4">
                            <label className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={field.name}
                                value="true"
                                checked={field.value === true}
                                onChange={() => field.onChange(true)} // Force bool
                                disabled={isLoading}
                              />
                              Vrai
                            </label>
                            <label className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={field.name}
                                value="false"
                                checked={field.value === false}
                                onChange={() => field.onChange(false)} // Force bool
                                disabled={isLoading}
                              />
                              Faux
                            </label>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                )}
                <FormField
                  control={form.control}
                  name={`questions.${questionIndex}.points`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          type="number"
                          disabled={isLoading}
                          placeholder="Nombre de points"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeQuestion(questionIndex)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="ghost"
              onClick={() =>
                appendQuestion({ text: "", questionType: "multiple", options: [], points: 1 })
              }
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter une question
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Enregistrement..." : "Enregistrer le quiz"}
            </Button>
          </form>
        </Form>
      )}
    </div>
  );
};
