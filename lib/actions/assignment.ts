'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/utils/auth';
import { Role } from '@/lib/types';
import { redirect } from 'next/navigation';
import { createClassroomNotification } from '@/lib/actions/notifications';

// 📌 Création d'un devoir
export async function createAssignment(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.ADMIN) redirect('/unauthorized');

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const classroomId = formData.get('classroomId') as string;
  const dueDateStr = formData.get('dueDate') as string;
  const dueDate = dueDateStr ? new Date(dueDateStr) : null;
  const maxPoints = parseInt(formData.get('maxPoints') as string) || 100;
  const attachmentRaw = formData.get('attachments') as string | null;

  if (!title || !description || !classroomId || !dueDate || isNaN(dueDate.getTime())) {
    throw new Error('Champs obligatoires manquants ou invalides.');
  }

  const assignment = await prisma.assignment.create({
  data: {
    id: crypto.randomUUID(),
    title,
    description,
    dueDate,
    classroomId,
    attachments: attachmentRaw || null, 
    updatedAt: new Date(),
  },
});

  await createClassroomNotification({
    classroomId,
    type: 'assignment',
    title: 'Nouveau devoir à rendre',
    description: `Le devoir « ${title} » est à rendre avant le ${dueDate.toLocaleDateString('fr-FR')}.`,
    link: `/classes-virtuelles/${classroomId}/assignments/${assignment.id}`,
    entityId: assignment.id,
  });

  revalidatePath('/scoolgui/admin/virtual-classrooms/assignments');
  redirect(`/scoolgui/admin/virtual-classrooms/${classroomId}/assignments/${assignment.id}`);
}

// 📝 Mise à jour d’un devoir
export async function updateAssignment(id: string, formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.ADMIN) redirect('/unauthorized');

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const dueDateStr = formData.get('dueDate') as string;
  const dueDate = dueDateStr ? new Date(dueDateStr) : null;
  const attachmentRaw = formData.get('attachments') as string | null;

  if (!title || !description || !dueDate || isNaN(dueDate.getTime())) {
    throw new Error('Champs invalides');
  }

  await prisma.assignment.update({
    where: { id },
    data: {
      title,
      description,
      dueDate,
      attachments: attachmentRaw ? JSON.parse(attachmentRaw) : null,
      updatedAt: new Date(),
    },
  });

  revalidatePath(`/scoolgui/admin/virtual-classrooms/assignments/${id}`);
}

// ✅ Correction d’une soumission
export async function gradeSubmission(submissionId: string, formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.ADMIN) redirect('/unauthorized');

  const grade = parseFloat(formData.get('grade') as string);
  const feedback = formData.get('feedback') as string;

  if (isNaN(grade) || grade < 0) {
    throw new Error('Note invalide');
  }

  await prisma.assignmentSubmission.update({
    where: { id: submissionId },
    data: {
      grade,
      feedback,
      updatedAt: new Date(),
    },
  });

  revalidatePath('/scoolgui/admin/virtual-classrooms/assignments');
}

// ❌ Suppression d’un devoir
export async function deleteAssignment(id: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.ADMIN) redirect('/unauthorized');

  await prisma.assignment.delete({ where: { id } });

  revalidatePath('/scoolgui/admin/virtual-classrooms/assignments');
  redirect('/scoolgui/admin/virtual-classrooms/assignments');
}

// 📚 Récupération des devoirs d'une classe (vue étudiante)
export async function getClassroomAssignments(classroomId: string) {
  const user = await getCurrentUser();
  if (!user) redirect('/unauthorized');

  const assignments = await prisma.assignment.findMany({
    where: { classroomId },
    include: {
      AssignmentSubmission: {
        where: { studentId: user.id },
      },
    },
    orderBy: { dueDate: 'asc' },
  });

  return assignments;
}

// 📤 Soumission d’un devoir par un élève
export async function submitAssignment(assignmentId: string, formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect('/unauthorized');

  const content = formData.get('content') as string;
  const rawAttachment = formData.get('attachments') as string;
  const attachments = rawAttachment ? JSON.parse(rawAttachment) : null;

  if (!content) throw new Error('Le contenu est requis');

  const existingSubmission = await prisma.assignmentSubmission.findUnique({
    where: {
      studentId_assignmentId: {
        studentId: user.id,
        assignmentId,
      },
    },
  });

  if (existingSubmission) {
    await prisma.assignmentSubmission.update({
      where: { id: existingSubmission.id },
      data: {
        content,
        attachments,
        updatedAt: new Date(),
      },
    });
  } else {
    await prisma.assignmentSubmission.create({
      data: {
        id: crypto.randomUUID(),
        content,
        attachments,
        studentId: user.id,
        assignmentId,
        updatedAt: new Date(),
      },
    });
  }

  revalidatePath(`/scoolgui/admin/virtual-classrooms/assignments`);
  revalidatePath(`/scoolgui/admin/virtual-classrooms/assignments/${assignmentId}`);
}

// Juste avant le return de ton composant page :
// Pass assignmentId as a parameter to the function
const submitAssignmentWithId = async (assignmentId: string, formData: FormData) => {
  "use server";
  await submitAssignment(assignmentId, formData);
};
