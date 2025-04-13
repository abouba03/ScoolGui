"use client";

import { useState } from "react";
import { CheckCircle, Clock } from "lucide-react";

import { CoursesList } from "@/components/courses-list";
import { InfoCard } from "./info-card";

interface MyCoursePageProps {
  completedCourses: any[];
  coursesInProgress: any[];
}

export const MyCoursePageClient = ({
  completedCourses,
  coursesInProgress,
}: MyCoursePageProps) => {
  const [filter, setFilter] = useState<"all" | "inProgress" | "completed">("all");

  const handleFilter = (type: "inProgress" | "completed") => {
    setFilter(prev => (prev === type ? "all" : type)); // Toggle
  };

  const getFilteredCourses = () => {
    switch (filter) {
      case "inProgress":
        return coursesInProgress;
      case "completed":
        return completedCourses;
      default:
        return [...coursesInProgress, ...completedCourses];
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button onClick={() => handleFilter("inProgress")}>
          <InfoCard
            icon={Clock}
            label="In Progress"
            numberOfItems={coursesInProgress.length}
            variant={filter === "inProgress" ? "success" : "default"}
          />
        </button>
        <button onClick={() => handleFilter("completed")}>
          <InfoCard
            icon={CheckCircle}
            label="Completed"
            numberOfItems={completedCourses.length}
            variant={filter === "completed" ? "success" : "default"}
          />
        </button>
      </div>

      <CoursesList items={getFilteredCourses()} />
    </div>
  );
};
