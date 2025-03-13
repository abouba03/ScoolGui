import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    // 📌 Nombre total d'examens
    const totalExams = await prisma.examen.count();

    // 📌 Nombre d'examens gratuits vs payants
    const totalFreeExams = await prisma.examen.count({ where: { isFree: true } });
    const totalPaidExams = totalExams - totalFreeExams;

    // 📌 Nombre total d'inscriptions à des examens
    const totalPurchases = await prisma.purchase.count({ where: { examenId: { not: null } } });

    // 📌 Les examens les plus populaires (ceux avec le plus d'inscriptions)
    const mostPopularExams = await prisma.examen.findMany({
      take: 5,
      orderBy: {
        purchases: { _count: "desc" },
      },
      include: {
        _count: {
          select: { purchases: true },
        },
      },
    });

    // Transformer les données pour le graphique
    const popularExamsFormatted = mostPopularExams.map((exam) => ({
      nom: exam.nom,
      totalPurchases: exam._count.purchases,
    }));

    return NextResponse.json({
      totalExams,
      totalFreeExams,
      totalPaidExams,
      totalPurchases,
      mostPopularExams: popularExamsFormatted,
    });
  } catch (error) {
    console.error("[ANALYTICS_GET_ERROR]", error);
    return NextResponse.json({ error: "Erreur interne." }, { status: 500 });
  }
}
