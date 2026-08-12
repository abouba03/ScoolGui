"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function ClassroomExerciseFilter({
  courses,
  currentCourse,
}: {
  courses: { id: string; title: string }[];
  currentCourse: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleCourseChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== "all") {
      params.set("course", value);
    } else {
      params.delete("course");
    }

    const queryString = params.toString();
    router.push(queryString ? `?${queryString}` : "?");
  };

  return (
    <div className="relative flex h-10 min-w-0 items-center gap-2 rounded-xl border border-slate-200/90 bg-white/85 px-3 shadow-sm transition-colors focus-within:border-blue-400 dark:border-zinc-700/80 dark:bg-zinc-900/85 dark:focus-within:border-blue-500/70">
      <BookOpen className="h-4 w-4 text-slate-500" />
      <Select value={currentCourse || "all"} onValueChange={handleCourseChange}>
        <SelectTrigger className="h-auto w-full min-w-0 border-0 bg-transparent p-0 shadow-none ring-0 focus:ring-0 focus-visible:ring-0 dark:bg-transparent">
          <SelectValue placeholder="Toutes les matières" />
        </SelectTrigger>
        <SelectContent className="max-h-[280px] overflow-y-auto">
          <SelectItem value="all">Toutes les matières</SelectItem>
          {courses.map((course) => (
            <SelectItem key={course.id} value={course.id}>
              {course.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
