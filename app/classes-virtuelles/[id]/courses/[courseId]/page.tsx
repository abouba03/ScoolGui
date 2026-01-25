import { getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import CourseDetailsClient from "./_components/course-details-client";
import RedirectPayment from "../../_components/redirect-payement";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface PageProps {
  params: {
    id: string;
    courseId: string;
  };
}

export default async function CourseDetailsPage({ params }: PageProps) {
  const { id, courseId } = await params;
  
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const enrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: { studentId: user.id },
    include: {
      VirtualClassroom: { include: { VirtualCourse: true } },
    },
  });

  // Vérification d'accès à la classe (paiement)
  if (
    !enrollment ||
    !enrollment.VirtualClassroom ||
    enrollment.VirtualClassroom.id !== id
  ) {
    return <RedirectPayment />;
  }

  const course = await prisma.virtualCourse.findUnique({
    where: { id: courseId },
    include: { chapters: { orderBy: { position: "asc" } } },
  });

  if (!course) notFound();

  const resources = await prisma.attachment.findMany({
    where: { courseId: course.id },
    orderBy: { createAt: "asc" },
  });

  const courseProgress = await prisma.courseProgress.findUnique({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId: course.id,
      },
    },
  });

  const progressObj: Record<string, boolean> = (courseProgress?.progress ?? {}) as Record<string, boolean>;
  const completedChapters = course.chapters.filter(
    (chapter: { id: string }) => progressObj[chapter.id]
  ).length;
  const progressPercent =
    course.chapters.length > 0
      ? Math.round((completedChapters / course.chapters.length) * 100)
      : 0;

  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <CourseDetailsClient
        course={course}
        resources={resources}
        courseProgress={courseProgress}
        progressPercent={progressPercent}
        params={id}
      />
    </Suspense>
  );
}