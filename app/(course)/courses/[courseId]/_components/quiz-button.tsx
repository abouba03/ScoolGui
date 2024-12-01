"use client"
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface QuizButtonProps {
  courseId: string;
  quizId: string;
}

export const QuizButton: React.FC<QuizButtonProps> = ({ courseId, quizId }) => {
  const router = useRouter();

  const handleQuizClick = () => {
    router.push(`/courses/${courseId}/quiz/${quizId}`);
  };

  return (
    <Button 
      onClick={handleQuizClick} 
      className="mt-4 p-2 bg-blue-500 text-white hover:bg-blue-400 rounded"
    >
      Aller au Quiz
    </Button>
  );
};
