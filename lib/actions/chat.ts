'use server';

import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/utils/auth';

export const sendChatMessage = async (classroomId: string, content: string) => {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/unauthorized');
  }
  
  if (!classroomId) {
    redirect('/user/virtual-classrooms');
  }
  
  // Get user's enrollment
  const enrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: {
      studentId: user.id
    }
  });
  
  // Verify classroom access
  if (!enrollment || enrollment.classroomId !== classroomId) {
    redirect('/user/virtual-classrooms');
  }
  
  if (!content.trim()) {
    return null;
  }
  
  await prisma.virtualChatMessage.create({
    data: {
      content,
      senderId: user.id,
      classroomId
    }
  });
  
  revalidatePath('/user/chat');
};

export const getChatMessages = async (classroomId?: string, limit = 50) => {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/unauthorized');
  }

  // Get user's enrollment
  const enrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: {
      studentId: user.id
    }
  });

  // If no enrollment, redirect to classrooms page
  if (!enrollment) {
    redirect('/user/virtual-classrooms');
  }

  // If no classroom ID provided, use enrolled classroom ID
  const targetClassroomId = classroomId || enrollment.classroomId;

  // Verify access to requested classroom
  if (enrollment.classroomId !== targetClassroomId) {
    redirect('/user/virtual-classrooms');
  }
  
  const messages = await prisma.virtualChatMessage.findMany({
    where: {
      classroomId: targetClassroomId
    },
    include: {
      sender: {
        select: {
          id: true,
          image: true,
          role: true
        }
      }
    },
    orderBy: {
      sentAt: 'desc'
    },
    take: limit
  });
  
  return messages.reverse();
};