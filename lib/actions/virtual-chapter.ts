'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/utils/auth';
import { Role } from '@/lib/types';
import { redirect } from 'next/navigation';


interface UpdateVirtualChapterInput {
  id: string;
  courseId: string;
  data: {
    title?: string;
    description?: string;
    position?: number;
    isPublished?: boolean;
    isFree?: boolean;
    displayType?: 'VIDEO' | 'SLIDES';
    videoUrl?: string;
    slideContent?: any;
  };
}

export async function updateVirtualChapter(input: UpdateVirtualChapterInput) {
  const user = await getCurrentUser();

  if (!user || user.role !== Role.ADMIN) {
    redirect('/unauthorized');
  }

  const { id, courseId, data } = input;

  const chapter = await prisma.virtualCourseChapter.update({
    where: {
      id,
    },
    data: {
      ...data,
      updatedAt: new Date(),
    },
    include: {
      VirtualCourse: {
        select: {
          classroomId: true,
        },
      },
    },
  });

  revalidatePath(`/scoolgui/admin/virtual-classrooms/${chapter.VirtualCourse.classroomId}/courses/${courseId}`);
  return chapter;
}


export async function createVirtualChapter(formData: FormData) {
  const user = await getCurrentUser();

  if (!user || user.role !== Role.ADMIN) {
    redirect('/unauthorized');
  }

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const position = parseInt(formData.get('position') as string) || 1;
  const isPublished = formData.get('isPublished') === 'true';
  const isFree = formData.get('isFree') === 'true';
  const courseId = formData.get('courseId') as string;

  if (!title || !courseId) {
    throw new Error('Champs obligatoires manquants');
  }

  await prisma.virtualCourseChapter.create({
    data: {
      title,
      description,
      position,
      isPublished,
      isFree,
      courseId,
    },
  });

  const course = await prisma.virtualCourse.findUnique({
    where: { id: courseId },
    select: { classroomId: true },
  });

  if (!course?.classroomId) {
    throw new Error("Classroom introuvable pour ce cours.");
  }

  revalidatePath(`/scoolgui/admin/virtual-classrooms/${course.classroomId}/courses/${courseId}`);
  redirect(`/scoolgui/admin/virtual-classrooms/${course.classroomId}/courses/${courseId}`);
}

export async function reorderVirtualChapters(courseId: string, orderedIds: string[]) {
  const user = await getCurrentUser();

  if (!user || user.role !== Role.ADMIN) {
    redirect("/unauthorized");
  }

  // On met à jour la position de chaque chapitre selon son nouvel index
  const updates = orderedIds.map((chapterId, index) =>
    prisma.virtualCourseChapter.update({
      where: { id: chapterId },
      data: { position: index + 1 },
    })
  );

  await Promise.all(updates);

  // On met à jour la vue du cours
  const course = await prisma.virtualCourse.findUnique({
    where: { id: courseId },
    select: { classroomId: true },
  });

  if (course?.classroomId) {
    revalidatePath(`/scoolgui/admin/virtual-classrooms/${course.classroomId}/courses/${courseId}`);
  }

  return { success: true };
}
