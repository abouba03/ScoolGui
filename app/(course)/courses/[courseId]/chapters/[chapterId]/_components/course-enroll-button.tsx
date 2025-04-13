// app/(course)/courses/[courseId]/chapters/[chapterId]/_components/course-enroll-button.tsx
"use client";

import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";

interface CourseEnrollButtonProps {
  price: number | null;
  isFree: boolean;
  courseId: string;
}

export const CourseEnrollButton = ({
  price,
  isFree,
  courseId,
}: CourseEnrollButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const onClick = async () => {
    try {
      setIsLoading(true);

      const endpoint = isFree
        ? `/api/courses/${courseId}/free-enroll`
        : `/api/courses/${courseId}/checkout`;

      const response = await axios.post(endpoint);

      if (!isFree) {
        window.location.assign(response.data.url);
      } else {
        toast.success("Vous êtes inscrit avec succès !");
        window.location.reload();
      }
    } catch (error) {
      toast.error("Une erreur est survenue.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={onClick}
      disabled={isLoading}
      size="sm"
      className="w-full md:w-auto"
    >
      {isFree ? "S'inscrire gratuitement" : `S'inscrire pour ${formatPrice(price!)}`}
    </Button>
  );
};
