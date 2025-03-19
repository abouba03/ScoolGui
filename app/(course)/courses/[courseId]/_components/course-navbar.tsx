import { Chapter, Course, UserProgress } from "@prisma/client"

import { NavbarRoutes } from "@/components/navbar-routes";

import { CourseMobileSidebar } from "./course-mobile-sidebar";
import { ModeToggle } from "@/components/mode-toggle";

// interface CourseNavbarProps {
//   course: Course & {
//     chapters: (Chapter & {
//       userProgress: UserProgress[] | null;
//     })[];
//   };
//   progressCount: number;
// };


interface CourseNavbarProps {
  course: Course & {
    chapters: (Chapter & {
      userProgresses: UserProgress[] | null; // Cohérence ici
    })[];
  };
  progressCount: number;
};

export const CourseNavbar = ({
  course,
  progressCount,
}: CourseNavbarProps) => {
  return (
    <div className=" px-4 border-b h-full flex items-center bg-primary/10 shadow-sm">
      <CourseMobileSidebar
        course={course}
        progressCount={progressCount}
      />
      <NavbarRoutes />  
      <div className="ml-3">
        <ModeToggle />
      </div>    
    </div>
  )
}