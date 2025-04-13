import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { getDashboardCourses } from "@/actions/get-dashboard-courses";
import { MyCoursePageClient } from "./_components/my-course-page-client";

export default async function MyCoursePage() {
  const { userId } = auth();

  if (!userId) return redirect("/");

  const {
    completedCourses,
    coursesInProgress,
  } = await getDashboardCourses(userId);

  return (
    <MyCoursePageClient
      completedCourses={completedCourses}
      coursesInProgress={coursesInProgress}
    />
  );
}
