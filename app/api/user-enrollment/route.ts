import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return new NextResponse("Non autorisé", { status: 401 });
    }

    // Chercher l'utilisateur par clerkId
    const user = await prisma.user.findUnique({
      where: { clerkId: userId }
    });

    if (!user) {
      return new NextResponse("Utilisateur non trouvé", { status: 404 });
    }

    // Récupérer l'inscription active de l'utilisateur
    const enrollment = await prisma.virtualClassroomEnrollment.findUnique({
      where: { 
        studentId: user.id,
      },
      include: {
        VirtualClassroom: true
      }
    });

    if (!enrollment || enrollment.status !== "ACTIVE") {
      return new NextResponse(null, { status: 404 });
    }

    return NextResponse.json({
      classroomId: enrollment.classroomId,
      enrollmentDate: enrollment.enrollmentDate,
      status: enrollment.status,
      classroom: enrollment.VirtualClassroom
    });

  } catch (error) {
    console.error("Erreur lors de la récupération de l'inscription:", error);
    return new NextResponse("Erreur interne", { status: 500 });
  }
}
