// lib/actions/student.ts
'use server';

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { syncEnrollmentStatus, syncAllEnrollmentStatuses } from "@/lib/utils/enrollment-status";

export async function enrollStudentToClassroom(formData: FormData) {
  const studentId = formData.get("studentId") as string;
  const classroomId = formData.get("classroomId") as string;
  const durationMonths = parseInt(formData.get("durationMonths") as string) || 1;
  const status = formData.get("status") as "ACTIVE" | "PAUSE" | "NOT" || "ACTIVE";

  if (!studentId || !classroomId) {
    throw new Error("Champs requis manquants.");
  }

  // Vérifie si déjà inscrit
  const existingEnrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: { studentId },
  });

  if (existingEnrollment) {
    throw new Error("Cet étudiant est déjà inscrit à une classe.");
  }

  // Calcul des dates d'abonnement
  const startDate = new Date();
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + durationMonths);

  await prisma.virtualClassroomEnrollment.create({
    data: {
      id: crypto.randomUUID(),
      studentId,
      classroomId,
      paymentStatus: "COMPLETED",
      status,
      startDate,
      endDate,
      durationMonths,
    },
  });

  revalidatePath("/scoolgui/admin/virtual-classrooms");
}

export async function updateStudentSubscription(formData: FormData) {
  const enrollmentId = formData.get("enrollmentId") as string;
  const status = formData.get("status") as "ACTIVE" | "PAUSE" | "NOT";
  const durationMonths = parseInt(formData.get("durationMonths") as string);
  const startDateStr = formData.get("startDate") as string;

  if (!enrollmentId || !status) {
    throw new Error("Paramètres manquants.");
  }

  const updateData: any = { status };

  // Si une nouvelle durée est fournie, recalculer les dates
  if (durationMonths && startDateStr) {
    const startDate = new Date(startDateStr);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + durationMonths);
    
    updateData.startDate = startDate;
    updateData.endDate = endDate;
    updateData.durationMonths = durationMonths;
  }

  await prisma.virtualClassroomEnrollment.update({
    where: { id: enrollmentId },
    data: updateData,
  });

  // Synchroniser le statut après la mise à jour
  await syncEnrollmentStatus(enrollmentId);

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

// Nouvelle action pour synchroniser tous les statuts d'une classe
export async function syncClassroomEnrollmentStatuses(formData: FormData) {
  const classroomId = formData.get("classroomId") as string;
  
  if (!classroomId) {
    throw new Error("ID de classe manquant.");
  }

  try {
    console.log(`Début de la synchronisation des statuts pour la classe ${classroomId}`);
    const updatedCount = await syncAllEnrollmentStatuses(classroomId);
    console.log(`Synchronisation terminée. ${updatedCount} statut(s) mis à jour.`);
    
    revalidatePath(`/scoolgui/admin/virtual-classrooms/${classroomId}/students`);
    revalidatePath(`/scoolgui/admin/virtual-classrooms/${classroomId}`);
    
    return { success: true, updatedCount };
  } catch (error) {
    console.error("Erreur lors de la synchronisation des statuts:", error);
    throw new Error("Erreur lors de la synchronisation des statuts d'abonnement.");
  }
}