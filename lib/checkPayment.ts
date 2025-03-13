import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";

export async function checkPayment(examId: string) {
    const { userId: clerkId } = auth();
    if (!clerkId) {
        throw new Error("Utilisateur non authentifié.");
    }

    // 🔍 Vérifier si l'examen est gratuit
    const examen = await prisma.examen.findUnique({
        where: { id: examId },
        select: { id: true, isFree: true },
    });

    if (!examen) {
        throw new Error("Examen introuvable.");
    }

    // ✅ Si l'examen est gratuit, accès direct
    if (examen.isFree) {
        return;
    }

    // 🔍 Vérifier si l'utilisateur a payé
    const purchase = await prisma.purchase.findUnique({
        where: { clerkId_examenId: { clerkId, examenId: examId } },
    });

    if (!purchase) {
        throw new Error("Accès refusé. Vous devez payer pour accéder à cet examen.");
    }
}
