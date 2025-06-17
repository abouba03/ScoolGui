//C:\Users\aboub\OneDrive\Desktop\ScoolGui\lib\actions\chat.ts
'use server';

import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/utils/auth';

export const sendChatMessage = async (
  classroomId: string,
  content: string,
  replyTo?: string
) => {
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
      id: crypto.randomUUID(),
      content,
      senderId: user.id,
      classroomId,
      ...(replyTo && { replyTo }) // Enregistre le message avec replyTo si fourni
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
    // Adjust the relation name below to match your Prisma schema.
    // For example, if the relation is called 'user', use 'user' instead of 'sender'.
    include: {
      User: {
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