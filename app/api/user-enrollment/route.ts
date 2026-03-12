import { getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return new NextResponse("Non autorisé", { status: 401 });
    }

    const anyEnrollment = await prisma.virtualClassroomEnrollment.findFirst({
      where: {
        studentId: user.id,
      },
      select: {
        id: true,
      },
    });

    const activeEnrollment = await prisma.virtualClassroomEnrollment.findFirst({
      where: {
        studentId: user.id,
        status: "ACTIVE",
      },
      include: {
        VirtualClassroom: true,
      },
    });

    return NextResponse.json({
      hasAnyEnrollment: !!anyEnrollment,
      enrollment: activeEnrollment
        ? {
            classroomId: activeEnrollment.classroomId,
            enrollmentDate: activeEnrollment.enrollmentDate,
            status: activeEnrollment.status,
            classroom: activeEnrollment.VirtualClassroom,
          }
        : null,
    });

  } catch (error) {
    console.error("Erreur lors de la récupération de l'inscription:", error);
    return new NextResponse("Erreur interne", { status: 500 });
  }
}
