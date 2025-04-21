import { Chapter, Course, UserProgress } from "@prisma/client";

import { NavbarRoutes } from "@/components/navbar-routes";
import { CourseMobileSidebar } from "./course-mobile-sidebar";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import Link from "next/link";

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
    <div className="fixed top-0 left-0 z-50 w-full h-16 px-4 border-b bg-secondary shadow-sm backdrop-blur-sm flex items-center justify-between">
      <CourseMobileSidebar
        course={course}
        progressCount={progressCount}
      />

      <div className="flex items-center gap-x-4 ml-auto">
        <Button>
          <Link href={"/scoolgui/accueil"}>
            Quittez le cours
          </Link>
        </Button>
        <ModeToggle />
      </div>
    </div>
  );
};
