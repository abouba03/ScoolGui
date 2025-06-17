'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getCurrentUser, checkAdminAccess } from '@/lib/utils/auth';
import { Role, PaymentStatus } from '@/lib/types';
import { redirect } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';

export async function getUserEnrollment() {
  const user = await getCurrentUser();
  if (!user) redirect('/unauthorized');

  const enrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: {
      studentId: user.id
    },
    include: {
      VirtualClassroom: {
        include: {
          VirtualCourse: {
            orderBy: { order: 'asc' },
            where: { isPublished: true }
          },
          VirtualClassroomTeacher: {
            include: { User: true }
          }
        }
      }
    }
  });

  return enrollment;
}

export async function getAvailableClassrooms() {
  const user = await getCurrentUser();
  if (!user) redirect('/unauthorized');

  const existingEnrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: { studentId: user.id }
  });

  if (existingEnrollment) return null;

  const classrooms = await prisma.virtualClassroom.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: {
          VirtualClassroomEnrollment: true,
          VirtualCourse: true
        }
      }
    }
  });

  return classrooms;
}

// export async function enrollInClassroom(classroomId: string) {
//   const user = await getCurrentUser();
//   if (!user) console.log('User not found', user);

//   const existingEnrollment = await prisma.virtualClassroomEnrollment.findUnique({
//     where: { studentId: user.id }
//   });

//   if (existingEnrollment) return;

//   await prisma.virtualClassroomEnrollment.create({
//     data: {
//       id: uuidv4(),
//       studentId: user.id,
//       classroomId,
//       paymentStatus: PaymentStatus.PENDING
//     }
//   });

//   redirect(`/payment/classroom/${classroomId}`);
// }

export async function deleteVirtualClassroom(id: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.ADMIN) redirect('/unauthorized');

  await prisma.virtualClassroom.delete({
    where: { id }
  });

  revalidatePath('/admin/virtual-classrooms');
}

export async function createVirtualClassroom(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.ADMIN) redirect('/unauthorized');

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const level = formData.get('level') as string;
  const price = parseFloat(formData.get('price') as string) || 0;
  const imageUrl = (formData.get('imageUrl') as string) || null;

  if (!name || !description || !level) {
    throw new Error('Missing required fields');
  }

  const classroom = await prisma.virtualClassroom.create({
    data: {
      id: uuidv4(),
      name,
      description,
      level,
      price,
      imageUrl,
      adminId: user.id,
      updatedAt: new Date()
    }
  });

  revalidatePath('/scoolgui/admin/virtual-classrooms');
  redirect(`/scoolgui/admin/virtual-classrooms/${classroom.id}`);
}
