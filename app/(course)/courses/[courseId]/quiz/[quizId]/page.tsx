"use client"
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';

export default function QuizPage() {
  const { courseId, quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const router = useRouter();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const userId = "your-user-id"; // Remplacez par la méthode pour obtenir l'utilisateur actuel

  const onSubmit = async (data) => {
    const formattedData = {
      userId,
      questions: quiz?.questions.map((question, index) => ({
        id: question.id,
        selectedAnswerId: data.questions[index].selectedAnswerId
      }))
    };

    console.log('Données formatées soumises:', JSON.stringify(formattedData, null, 2));  // Affiche les données formatées

    try {
      await axios.post(`/api/courses/${courseId}/quizzes/${quizId}/submit`, formattedData);
      toast.success('Quiz soumis avec succès');
      router.push(`/courses/${courseId}/quiz/${quizId}/result`);
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);  // Affiche l'erreur en détail
      toast.error('Erreur lors de la soumission du quiz');
    }
  };

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await axios.get(`/api/courses/${courseId}/quizzes/${quizId}`);
        setQuiz(response.data);
      } catch (error) {
        toast.error('Erreur lors du chargement du quiz');
      }
    };

    fetchQuiz();
  }, [courseId, quizId]);

  if (!quiz) return <div className="flex justify-center items-center h-screen">Chargement...</div>;

  return (
    <div className="max-w-lg mx-auto mt-8 p-6 border rounded-lg shadow-lg">
      <h1 className="text-2xl font-bold mb-4">{quiz.title}</h1>
      {quiz.description && <p className="mb-4">{quiz.description}</p>}
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-4">
          {quiz.questions.map((question, qIndex) => (
            <fieldset key={question.id}>
              <legend className="font-bold mb-2">{question.text}</legend>
              {question.answers.map((answer, aIndex) => (
                <div key={answer.id}>
                  <input
                    type="radio"
                    id={`question-${qIndex}-answer-${aIndex}`}
                    {...register(`questions.${qIndex}.selectedAnswerId`, { required: true })}
                    value={answer.id}
                  />
                  <label htmlFor={`question-${qIndex}-answer-${aIndex}`} className="ml-2">{answer.text}</label>
                </div>
              ))}
            </fieldset>
          ))}
        </div>
        <Button type="submit" disabled={isSubmitting} className="mt-4">Soumettre</Button>
      </form>
    </div>
  );
}
