// app/(course)/courses/[courseId]/quiz/[quizId]/result/page.tsx
"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';

interface UserQuizResult {
  id: string;
  score: number;
  createdAt: string;
}

export default function QuizResultPage() {
  const { courseId, quizId } = useParams();
  const [result, setResult] = useState<UserQuizResult | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const response = await axios.get(`/api/courses/${courseId}/quizzes/${quizId}/result`);
        setResult(response.data);
      } catch (error) {
        toast.error('Erreur lors du chargement des résultats du quiz');
      }
    };

    fetchResult();
  }, [courseId, quizId]);

  if (!result) return <div className="flex items-center justify-center h-screen">Chargement...</div>;

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-3xl font-bold mb-4">Résultats du quiz</h1>
      <p className="text-xl mb-2">Score: {result.score}%</p>
      <p className="text-xl mb-8">Date: {new Date(result.createAt).toLocaleString()}</p>
      <button
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        onClick={() => router.push(`/courses/${courseId}`)}
      >
        Retour au cours
      </button>
    </div>
  );
}
