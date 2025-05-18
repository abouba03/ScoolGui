'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/utils/auth';
import { Role } from '@/lib/types';
import { redirect } from 'next/navigation';

export async function createCourse(formData: FormData) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== Role.ADMIN) {
    redirect('/unauthorized');
  }
  
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const classroomId = formData.get('classroomId') as string;
  const contentType = formData.get('contentType') as 'video' | 'slides' | 'text';
  const order = parseInt(formData.get('order') as string) || 1;
  const isPublished = formData.get('isPublished') === 'true';
  
  if (!title || !description || !classroomId || !contentType) {
    throw new Error('Missing required fields');
  }
  
  // Create initial empty content based on type
  let content: any = { type: contentType };
  
  switch (contentType) {
    case 'video':
      content.data = {
        videoUrl: '',
        duration: 0,
        thumbnailUrl: null
      };
      break;
    case 'slides':
      content.data = {
        slides: []
      };
      break;
    case 'text':
      content.data = {
        text: ''
      };
      break;
  }
  
  const course = await prisma.virtualCourse.create({
    data: {
      title,
      description,
      content,
      order,
      isPublished,
      classroomId
    }
  });
  
  revalidatePath('/admin/courses');
  redirect(`/admin/courses/${course.id}`);
}