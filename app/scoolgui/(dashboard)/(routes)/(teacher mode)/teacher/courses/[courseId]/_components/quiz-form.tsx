"use client"

import axios from 'axios';
import toast from 'react-hot-toast';
import { useForm, useFieldArray } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Pencil, Trash2, Plus } from 'lucide-react';

const formSchema = z.object({
  title: z.string().min(1, {
    message: 'Le titre est requis',
  }),
  description: z.string().optional(),
  questions: z.array(
    z.object({
      text: z.string().min(1, { message: 'La question est requise' }),
      options: z.array(
        z.object({
          text: z.string().min(1, { message: 'L\'option est requise' }),
          isCorrect: z.boolean(),
        })
      ).min(2, { message: 'Au moins deux options sont requises' }),
    })
  ).min(1, { message: 'Au moins une question est requise' }),
});

interface QuizFormProps {
  courseId: string;
}

export const QuizForm = ({ courseId }: QuizFormProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [quizPreview, setQuizPreview] = useState<z.infer<typeof formSchema> | null>(null);

  const toggleEdit = () => setIsEditing((current) => !current);
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      questions: [{ text: '', options: [{ text: '', isCorrect: false }] }],
    },
  });

  const { fields: questionFields, append: appendQuestion, remove: removeQuestion } = useFieldArray({
    control: form.control,
    name: 'questions',
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const response = await axios.post(`/api/courses/${courseId}/quizzes`, values);
      toast.success('Quiz créé avec succès');
      setQuizPreview(values);
      toggleEdit();
      router.refresh();
    } catch {
      toast.error('Une erreur s\'est produite');
    }
  };

  return (
    <div className="mt-6 border bg-slate-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Créer un quiz
        <Button onClick={toggleEdit} variant="ghost">
          {isEditing ? <> Annuler</> : <>
            <Pencil className="h-4 w-4 mr-2" />
            Ajouter un quiz
          </>}
        </Button>
      </div>
      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      disabled={form.formState.isSubmitting}
                      placeholder="Titre du quiz"
                      {...field}
                    />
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
                    <Textarea
                      disabled={form.formState.isSubmitting}
                      placeholder="Description du quiz"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {questionFields.map((question, questionIndex) => (
              <div key={question.id} className="space-y-4">
                <FormField
                  control={form.control}
                  name={`questions.${questionIndex}.text`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          disabled={form.formState.isSubmitting}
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
                  name={`questions.${questionIndex}.options`}
                  render={() => (
                    <div className="space-y-2">
                      {form.watch(`questions.${questionIndex}.options`).map((_, optionIndex) => (
                        <div key={optionIndex} className="flex items-center gap-x-2">
                          <FormField
                            control={form.control}
                            name={`questions.${questionIndex}.options.${optionIndex}.text`}
                            render={({ field }) => (
                              <FormItem className="flex-1">
                                <FormControl>
                                  <Input
                                    disabled={form.formState.isSubmitting}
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
                                    type="radio"
                                    {...field}
                                    onChange={() => form.setValue(`questions.${questionIndex}.options`, form.watch(`questions.${questionIndex}.options`).map((opt, idx) => ({
                                      ...opt,
                                      isCorrect: idx === optionIndex,
                                    })))}
                                    value={String(field.value)} // Convert boolean to string
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          {optionIndex > 0 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => form.setValue(`questions.${questionIndex}.options`, form.watch(`questions.${questionIndex}.options`).filter((_, idx) => idx !== optionIndex))}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => form.setValue(`questions.${questionIndex}.options`, [...form.watch(`questions.${questionIndex}.options`), { text: '', isCorrect: false }])}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Ajouter une option
                      </Button>
                    </div>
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
            <Button type="button" variant="ghost" onClick={() => appendQuestion({ text: '', options: [{ text: '', isCorrect: false }] })}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter une question
            </Button>
            <div className="flex items-center gap-x-2">
              <Button disabled={!form.formState.isValid || form.formState.isSubmitting} type="submit">
                Enregistrer
              </Button>
            </div>
          </form>
        </Form>
      )}
      {quizPreview && (
        <div className="mt-4 p-4 border rounded-md bg-white">
          <h2 className="font-bold text-lg">{quizPreview.title}</h2>
          <p>{quizPreview.description}</p>
          <ol className="list-decimal pl-5 mt-2">
            {quizPreview.questions.map((question, qIndex) => (
              <li key={qIndex}>
                <h3 className="font-semibold">{question.text}</h3>
                <ul className="list-disc pl-5">
                  {question.options.map((option, oIndex) => (
                    <li key={oIndex}>
                      {option.text} {option.isCorrect && <span className="text-green-600">(Correct)</span>}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <Button onClick={toggleEdit} variant="ghost">
            Modifier le quiz
          </Button>
        </div>
      )}
    </div>
  );
};
