'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/utils/auth';
import { Role } from '@/lib/types';
import { redirect } from 'next/navigation';

export const createAnnouncement = async (classroomId: string, formData: FormData) => {
  const user = await getCurrentUser();
  
  
  // Check if the user has access to this classroom
  const hasAccess = await prisma.virtualClassroom.findFirst({
    where: {
      id: classroomId,
      OR: [
        { adminId: user.id },
        {
          teachers: {
            some: {
              teacherId: user.id
            }
          }
        }
      ]
    }
  });
  
  if (!hasAccess) {
    throw new Error('You do not have access to this classroom');
  }
  
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  
  if (!title || !content) {
    throw new Error('Missing required fields');
  }

  await prisma.announcement.create({
    data: {
      title,
      content,
      classroomId
    }
  });
  
  revalidatePath(`/teacher/virtual-classrooms/${classroomId}`);
};

export const markAnnouncementAsSeen = async (announcementId: string) => {
  const user = await getCurrentUser();
  
  if (!user) {
    throw new Error('Unauthorized');
  }

  const announcement = await prisma.announcement.findUnique({
    where: { id: announcementId },
    include: {
      classroom: {
        include: {
          enrollments: {
            where: {
              studentId: user.id,
              paymentStatus: 'COMPLETED'
            }
          }
        }
      }
    }
  });
  
  if (!announcement || !announcement.classroom.enrollments.length) {
    throw new Error('Announcement not found or you are not enrolled in this classroom');
  }

  await prisma.announcementSeen.upsert({
    where: {
      userId_announcementId: {
        userId: user.id,
        announcementId
      }
    },
    update: {
      seenAt: new Date()
    },
    create: {
      userId: user.id,
      announcementId
    }
  });
  
  revalidatePath(`/user/virtual-classrooms/${announcement.classroom.id}`);
};

export const getClassroomAnnouncements = async (classroomId: string) => {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/unauthorized');
  }
  
  // Check if the user is part of this classroom
  const classroom = await prisma.virtualClassroom.findFirst({
    where: {
      id: classroomId,
      OR: [
        { adminId: user.id },
        {
          teachers: {
            some: {
              teacherId: user.id
            }
          }
        },
        {
          enrollments: {
            some: {
              studentId: user.id,
              paymentStatus: 'COMPLETED'
            }
          }
        }
      ]
    }
  });
  
  if (!classroom) {
    redirect('/user/virtual-classrooms');
  }

  const announcements = await prisma.announcement.findMany({
    where: { classroomId },
    include: {
      seenBy: {
        where: {
          userId: user.id
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return announcements;
};