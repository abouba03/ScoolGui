import { Chapter, Course, UserProgress } from "@prisma/client";

import { NavbarRoutes } from "@/components/navbar-routes";
import { CourseMobileSidebar } from "./course-mobile-sidebar";
import { ModeToggle } from "@/components/mode-toggle";

interface CourseNavbarProps {
  course: Course & {
    chapters: (Chapter & {
      userProgresses: UserProgress[] | null;
    })[];
  };
  progressCount: number;
};

export const CourseNavbar = ({
  course,
  progressCount,
}: CourseNavbarProps) => {
  return (
    <div className="fixed top-0 left-0 z-50 w-full  -4 border-b bg-white shadow-sm flex items-center justify-between backdrop-blur-md">
      <CourseMobileSidebar
        course={course}
        progressCount={progressCount}
      />

      <div className="flex items-center gap-x-4 ml-auto">
        <NavbarRoutes />
        <ModeToggle />
      </div>
    </div>
  );
};
