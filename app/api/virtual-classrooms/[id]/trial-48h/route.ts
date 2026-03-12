import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const existingEnrollment = await prisma.virtualClassroomEnrollment.findUnique({
      where: { studentId: user.id },
      select: { id: true },
    });

    if (existingEnrollment) {
      return NextResponse.json(
        { error: "Accès 48h déjà utilisé" },
        { status: 409 }
      );
    }

    const classroom = await prisma.virtualClassroom.findUnique({
      where: { id: params.id },
      select: { id: true, isActive: true },
    });

    if (!classroom || !classroom.isActive) {
      return NextResponse.json(
        { error: "Classe virtuelle indisponible" },
        { status: 404 }
      );
    }

    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + 48 * 60 * 60 * 1000);

    await prisma.virtualClassroomEnrollment.create({
      data: {
        studentId: user.id,
        classroomId: classroom.id,
        status: "ACTIVE",
        paymentStatus: "PENDING",
        isActive: true,
        startDate,
        endDate,
        durationMonths: 0,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erreur activation accès 48h:", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
