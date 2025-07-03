import { prisma } from "@/lib/db";

export type ActualStatus = "ACTIVE" | "PAUSE" | "NOT" | "EXPIRED";

export function getActualStatus(enrollment: {
  status: "ACTIVE" | "PAUSE" | "NOT";
  endDate?: Date | null;
}): ActualStatus {
  const now = new Date();
  const endDate = enrollment.endDate ? new Date(enrollment.endDate) : null;
  
  // Vérifier d'abord l'expiration basée sur la date, peu importe le statut
  if (endDate && now > endDate) {
    return "EXPIRED";
  }
  
  // Si pas expiré, retourner le statut en base
  return enrollment.status;
}

export async function syncEnrollmentStatus(enrollmentId: string) {
  const enrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: { id: enrollmentId }
  });

  if (!enrollment) return null;

  const actualStatus = getActualStatus(enrollment);
  
  // Si le statut actuel ne correspond pas au statut en DB
  if (actualStatus === "EXPIRED" && enrollment.status !== "NOT") {
    await prisma.virtualClassroomEnrollment.update({
      where: { id: enrollmentId },
      data: { status: "NOT" }
    });
    return "NOT";
  }
  
  // Si l'abonnement devrait être actif mais ne l'est pas
  if (actualStatus === "ACTIVE" && enrollment.status === "NOT") {
    const now = new Date();
    const endDate = enrollment.endDate ? new Date(enrollment.endDate) : null;
    
    if (endDate && now <= endDate) {
      await prisma.virtualClassroomEnrollment.update({
        where: { id: enrollmentId },
        data: { status: "ACTIVE" }
      });
      return "ACTIVE";
    }
  }

  return enrollment.status;
}

export async function syncAllEnrollmentStatuses(classroomId?: string) {
  const where = classroomId ? { classroomId } : {};
  
  const enrollments = await prisma.virtualClassroomEnrollment.findMany({
    where,
    select: { id: true, status: true, endDate: true, startDate: true, studentId: true }
  });

  const updates = [];
  const now = new Date();
  
  for (const enrollment of enrollments) {
    const actualStatus = getActualStatus(enrollment);
    let shouldUpdate = false;
    let newStatus: "ACTIVE" | "PAUSE" | "NOT" = enrollment.status;
    
    // Cas 1: L'abonnement est expiré (peu importe le statut actuel)
    if (actualStatus === "EXPIRED" && enrollment.status !== "NOT") {
      shouldUpdate = true;
      newStatus = "NOT";
      console.log(`Abonnement expiré détecté pour l'étudiant ${enrollment.studentId}. Mise à jour du statut vers NOT.`);
    }
    
    // Cas 2: L'abonnement devrait être actif mais le statut est "NOT"
    if (actualStatus === "ACTIVE" && enrollment.status === "NOT") {
      const endDate = enrollment.endDate ? new Date(enrollment.endDate) : null;
      if (endDate && now <= endDate) {
        shouldUpdate = true;
        newStatus = "ACTIVE";
        console.log(`Abonnement valide détecté pour l'étudiant ${enrollment.studentId}. Mise à jour du statut vers ACTIVE.`);
      }
    }
    
    if (shouldUpdate) {
      updates.push(
        prisma.virtualClassroomEnrollment.update({
          where: { id: enrollment.id },
          data: { status: newStatus }
        })
      );
    }
  }

  if (updates.length > 0) {
    await Promise.all(updates);
    console.log(`${updates.length} statut(s) d'abonnement synchronisé(s).`);
  } else {
    console.log("Tous les statuts d'abonnement sont déjà synchronisés.");
  }

  return updates.length;
}
