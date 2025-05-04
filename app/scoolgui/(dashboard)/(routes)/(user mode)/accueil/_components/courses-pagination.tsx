// app/(routes)/acceuil/_components/courses-pagination.tsx
"use client";

import { useState } from "react";
import { CoursesList } from "@/components/courses-list";
import { Course, Category } from "@prisma/client";

type CourseWithProgressWithCategory = Course & {
  category: Category | null;
  chapters: { id: string }[];
  progress: number | null;
};

interface CoursesPaginationProps {
  items: CourseWithProgressWithCategory[];
}

export const CoursesPagination = ({ items }: CoursesPaginationProps) => {
  const [visibleCount, setVisibleCount] = useState(12);

  const handleShowMore = () => {
    setVisibleCount((prev) => prev + 12);
  };

  const visibleItems = items.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      <CoursesList items={visibleItems} />

      {visibleCount < items.length && (
        <div className="flex justify-center">
          <button
            onClick={handleShowMore}
            className="px-4 py-2 text-sm font-medium rounded-md bg-primary text-white hover:bg-primary/90 transition"
          >
            Montrer plus
          </button>
        </div>
      )}
    </div>
  );
};
