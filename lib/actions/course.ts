'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/utils/auth';
import { Role } from '@/lib/types';
import { redirect } from 'next/navigation';
import { createClassroomNotification } from '@/lib/actions/notifications';

export async function createCourse(formData: FormData) {
  const user = await getCurrentUser();

  if (!user || user.role !== Role.ADMIN) {
    redirect('/unauthorized');
  }

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const classroomId = formData.get('classroomId') as string;
  const order = parseInt(formData.get('order') as string) || 1;
  const isPublished = formData.get('isPublished') === 'true';

  if (!title || !description || !classroomId) {
    throw new Error('Missing required fields');
  }

  // Content par défaut vide
  const content = {
    type: 'empty',
    data: null,
  };

  const course = await prisma.virtualCourse.create({
    data: {
      title,
      description,
      content,
      order,
      isPublished,
      classroomId,
    },
  });

  await createClassroomNotification({
    classroomId,
    type: 'course',
    title: 'Nouveau cours disponible',
    description: `Le cours « ${title} » vient d'être ajouté à votre classe.`,
    link: `/classes-virtuelles/${classroomId}/courses/${course.id}`,
    entityId: course.id,
  });

  revalidatePath(`/scoolgui/admin/virtual-classrooms/${classroomId}`);
  redirect(`/scoolgui/admin/virtual-classrooms/${classroomId}`);
}


export async function updateCourse(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.ADMIN) {
    redirect("/unauthorized");
  }

  const id = formData.get("id") as string;
  const classroomId = formData.get("classroomId") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const order = parseInt(formData.get("order") as string) || 1;
  const isPublished = formData.get("isPublished") === "true";

  if (!id || !title || !classroomId) {
    throw new Error("Champs obligatoires manquants");
  }

  await prisma.virtualCourse.update({
    where: { id },
    data: {
      title,
      description,
      order,
      isPublished,
      updatedAt: new Date()
    },
  });

  revalidatePath(`/scoolgui/admin/virtual-classrooms/${classroomId}`);
  redirect(`/scoolgui/admin/virtual-classrooms/${classroomId}`);
}