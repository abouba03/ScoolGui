import { getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const enrollment = await prisma.virtualClassroomEnrollment.findFirst({
      where: {
        studentId: user.id,
      },
      include: {
        VirtualClassroom: {
          select: {
            name: true,
            id: true,
          },
        },
      },
    });

    if (!enrollment) {
      return NextResponse.json(null);
    }

    return NextResponse.json(enrollment);
  } catch (error) {
    console.error("Erreur lors de la récupération de l'abonnement:", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
