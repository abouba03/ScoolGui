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
          // Include related courses and teachers; avoid passing filters/orderBy inside include
          // which can cause runtime errors depending on Prisma client version.
          VirtualCourse: true,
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

export async function activate48hTrialAccess(classroomId: string) {
  const user = await getCurrentUser();
  if (!user) redirect('/unauthorized');

  const existingEnrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: { studentId: user.id }
  });

  if (existingEnrollment) {
    redirect(`/classes-virtuelles/${classroomId}/courses`);
  }

  const classroom = await prisma.virtualClassroom.findUnique({
    where: { id: classroomId },
    select: { id: true, isActive: true },
  });

  if (!classroom || !classroom.isActive) {
    throw new Error('Classe virtuelle indisponible');
  }

  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + 48 * 60 * 60 * 1000);

  await prisma.virtualClassroomEnrollment.create({
    data: {
      studentId: user.id,
      classroomId,
      status: 'ACTIVE',
      paymentStatus: 'PENDING',
      isActive: true,
      startDate,
      endDate,
      durationMonths: 0,
    },
  });

  revalidatePath(`/classes-virtuelles/${classroomId}/courses`);
  redirect(`/classes-virtuelles/${classroomId}/courses`);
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

export async function updateVirtualClassroom(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.ADMIN) redirect('/unauthorized');

  const id = formData.get('id') as string;
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const level = formData.get('level') as string;
  const price = parseFloat(formData.get('price') as string) || 0;
  const imageUrl = (formData.get('imageUrl') as string) || null;
  const isActive = formData.get('isActive') === 'true';

  if (!id || !name || !description || !level) {
    throw new Error('Missing required fields');
  }

  await prisma.virtualClassroom.update({
    where: { id },
    data: {
      name,
      description,
      level,
      price,
      imageUrl,
      isActive,
      updatedAt: new Date()
    }
  });

  revalidatePath('/scoolgui/admin/virtual-classrooms');
  revalidatePath(`/scoolgui/admin/virtual-classrooms/${id}`);
  redirect(`/scoolgui/admin/virtual-classrooms/${id}`);
}

export async function deleteVirtualClassroom(id: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.ADMIN) redirect('/unauthorized');

  await prisma.virtualClassroom.delete({
    where: { id }
  });

  revalidatePath('/scoolgui/admin/virtual-classrooms');
  redirect('/scoolgui/admin/virtual-classrooms');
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
