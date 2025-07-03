import { prisma } from "@/lib/db";

export async function updateExpiredSubscriptions() {
  const now = new Date();
  
  // Trouve tous les abonnements actifs dont la date de fin est dépassée
  const expiredSubscriptions = await prisma.virtualClassroomEnrollment.findMany({
    where: {
      status: "ACTIVE",
      endDate: {
        not: null,
        lt: now // endDate < maintenant
      }
    }
  });

  // Met à jour le statut vers "PAUSE" pour les abonnements expirés
  if (expiredSubscriptions.length > 0) {
    await prisma.virtualClassroomEnrollment.updateMany({
      where: {
        id: {
          in: expiredSubscriptions.map(sub => sub.id)
        }
      },
      data: {
        status: "PAUSE"
      }
    });

    console.log(`${expiredSubscriptions.length} abonnements mis à jour vers PAUSE`);
  }

  return expiredSubscriptions.length;
}

export function getSubscriptionStatus(enrollment: any): "ACTIVE" | "PAUSE" | "NOT" {
  if (!enrollment) return "NOT";
  
  // Si pas de dates définies, utiliser le statut actuel
  if (!enrollment.endDate) {
    return enrollment.status || "NOT";
  }

  const now = new Date();
  const endDate = new Date(enrollment.endDate);

  // Si la date de fin est dépassée, le statut devrait être PAUSE
  if (endDate < now && enrollment.status === "ACTIVE") {
    return "PAUSE";
  }

  return enrollment.status || "NOT";
}

export function isSubscriptionValid(enrollment: any): boolean {
  const status = getSubscriptionStatus(enrollment);
  return status === "ACTIVE";
}
