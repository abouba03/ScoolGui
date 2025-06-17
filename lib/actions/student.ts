// lib/actions/student.ts
'use server';

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function enrollStudentToClassroom(formData: FormData) {
  const studentId = formData.get("studentId") as string;
  const classroomId = formData.get("classroomId") as string;

  if (!studentId || !classroomId) {
    throw new Error("Champs requis manquants.");
  }

  // Vérifie si déjà inscrit
  const existingEnrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: {
      studentId,
    },
  });

  if (existingEnrollment) {
    throw new Error("Cet étudiant est déjà inscrit à une classe.");
  }

  await prisma.virtualClassroomEnrollment.create({
    data: {
      id: crypto.randomUUID(),
      studentId,
      classroomId,
      paymentStatus: "COMPLETED",
    },
  });

  revalidatePath("/scoolgui/admin/virtual-classrooms");
}
export async function removeStudentFromClassroom(formData: FormData) {
  const enrollmentId = formData.get("enrollmentId") as string;
  const classroomId = formData.get("classroomId") as string;

  if (!enrollmentId || !classroomId) {
    throw new Error("Paramètres manquants.");
  }

  await prisma.virtualClassroomEnrollment.delete({
    where: { id: enrollmentId }
  });

  revalidatePath(`/scoolgui/admin/virtual-classrooms/${classroomId}/students`);
  redirect(`/scoolgui/admin/virtual-classrooms/${classroomId}/students`);
}