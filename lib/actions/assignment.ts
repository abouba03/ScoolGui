'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/utils/auth';
import { Role } from '@/lib/types';
import { redirect } from 'next/navigation';

export async function createAssignment(formData: FormData) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== Role.ADMIN) {
    redirect('/unauthorized');
  }
  
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const classroomId = formData.get('classroomId') as string;
  const dueDate = new Date(formData.get('dueDate') as string);
  const maxPoints = parseInt(formData.get('maxPoints') as string) || 100;
  
  if (!title || !description || !classroomId || !dueDate) {
    throw new Error('Missing required fields');
  }
  
  const assignment = await prisma.assignment.create({
    data: {
      title,
      description,
      dueDate,
      // maxPoints,
      classroomId,
      attachments: [] // Handle file uploads in a real implementation
    }
  });
  
  revalidatePath('/admin/assignments');
  redirect(`/admin/assignments/${assignment.id}`);
}

export async function updateAssignment(id: string, formData: FormData) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== Role.ADMIN) {
    redirect('/unauthorized');
  }
  
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const dueDate = new Date(formData.get('dueDate') as string);
  const maxPoints = parseInt(formData.get('maxPoints') as string) || 100;
  
  if (!title || !description || !dueDate) {
    throw new Error('Missing required fields');
  }
  
  await prisma.assignment.update({
    where: { id },
    data: {
      title,
      description,
      dueDate,
      // maxPoints,
      attachments: [] // Handle file uploads in a real implementation
    }
  });
  
  revalidatePath(`/admin/assignments/${id}`);
}

export async function gradeSubmission(submissionId: string, formData: FormData) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== Role.ADMIN) {
    redirect('/unauthorized');
  }
  
  const grade = parseFloat(formData.get('grade') as string);
  const feedback = formData.get('feedback') as string;
  
  if (isNaN(grade) || grade < 0) {
    throw new Error('Invalid grade');
  }
  
  await prisma.assignmentSubmission.update({
    where: { id: submissionId },
    data: {
      grade,
      feedback
    }
  });
  
  revalidatePath('/admin/assignments');
}

export async function deleteAssignment(id: string) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== Role.ADMIN) {
    redirect('/unauthorized');
  }
  
  await prisma.assignment.delete({
    where: { id }
  });
  
  revalidatePath('/admin/assignments');
  redirect('/admin/assignments');
}

export async function getClassroomAssignments(classroomId: string) {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/unauthorized');
  }
  
  // Get assignments for the classroom
  const assignments = await prisma.assignment.findMany({
    where: {
      classroomId
    },
    include: {
      submissions: {
        where: {
          studentId: user.id
        }
      }
    },
    orderBy: {
      dueDate: 'asc'
    }
  });
  
  return assignments;
}

export async function submitAssignment(assignmentId: string, formData: FormData) {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/unauthorized');
  }
  
  const content = formData.get('content') as string;
  const attachments = JSON.parse(formData.get('attachments') as string);
  
  if (!content) {
    throw new Error('Content is required');
  }
  
  // Check if submission already exists
  const existingSubmission = await prisma.assignmentSubmission.findUnique({
    where: {
      studentId_assignmentId: {
        studentId: user.id,
        assignmentId
      }
    }
  });
  
  if (existingSubmission) {
    // Update existing submission
    await prisma.assignmentSubmission.update({
      where: {
        id: existingSubmission.id
      },
      data: {
        content,
        attachments,
        updatedAt: new Date()
      }
    });
  } else {
    // Create new submission
    await prisma.assignmentSubmission.create({
      data: {
        content,
        attachments,
        studentId: user.id,
        assignmentId
      }
    });
  }
  
  revalidatePath(`/user/assignments`);
  revalidatePath(`/user/virtual-classrooms/${assignmentId}`);
}