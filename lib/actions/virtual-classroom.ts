'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/utils/auth';
import { Role, PaymentStatus } from '@/lib/types';
import { redirect } from 'next/navigation';

export async function getUserEnrollment() {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/unauthorized');
  }
  
  const enrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: {
      studentId: user.id
    },
    include: {
      classroom: {
        include: {
          courses: {
            orderBy: {
              order: 'asc'
            },
            where: {
              isPublished: true
            }
          },
          teachers: {
            include: {
              teacher: true
            }
          }
        }
      }
    }
  });
  
  return enrollment;
}

export async function getAvailableClassrooms() {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/unauthorized');
  }
  
  // Check if user is already enrolled
  const existingEnrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: {
      studentId: user.id
    }
  });
  
  if (existingEnrollment) {
    return null; // User is already enrolled
  }
  
  const classrooms = await prisma.virtualClassroom.findMany({
    where: {
      isActive: true
    },
    include: {
      _count: {
        select: {
          enrollments: true,
          courses: true
        }
      }
    }
  });
  
  return classrooms;
}

export async function enrollInClassroom(classroomId: string) {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/unauthorized');
  }
  
  // Check if user is already enrolled in any classroom
  const existingEnrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: {
      studentId: user.id
    }
  });
  
  if (existingEnrollment) {
    return; // User is already enrolled
  }
  
  // Create enrollment (payment would be handled separately)
  await prisma.virtualClassroomEnrollment.create({
    data: {
      studentId: user.id,
      classroomId,
      paymentStatus: PaymentStatus.PENDING
    }
  });
  
  // Redirect to payment processing page
  redirect(`/payment/classroom/${classroomId}`);
}

export async function deleteVirtualClassroom(id: string) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== Role.ADMIN) {
    redirect('/unauthorized');
  }
  
  await prisma.virtualClassroom.delete({
    where: { id }
  });
  
  revalidatePath('/admin/virtual-classrooms');
}

export async function createVirtualClassroom(formData: FormData) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== Role.ADMIN) {
    redirect('/unauthorized');
  }
  
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const level = formData.get('level') as string;
  const price = parseFloat(formData.get('price') as string) || 0;
  const imageUrl = formData.get('imageUrl') as string || null;
  
  if (!name || !description || !level) {
    throw new Error('Missing required fields');
  }
  
  const classroom = await prisma.virtualClassroom.create({
    data: {
      name,
      description,
      level,
      price,
      imageUrl,
      adminId: user.id
    }
  });
  
  revalidatePath('/admin/virtual-classrooms');
  redirect(`/admin/virtual-classrooms/${classroom.id}`);
}