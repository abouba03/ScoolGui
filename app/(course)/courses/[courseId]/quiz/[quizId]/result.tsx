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

  if (!result) return <div>Chargement...</div>;

  return (
    <div>
      <h1>Résultats du quiz</h1>
      <p>Score: {result.score}%</p>
      <p>Date: {new Date(result.createdAt).toLocaleString()}</p>
      <button onClick={() => router.push(`/courses/${courseId}`)}>Retour au cours</button>
    </div>
  );
}
