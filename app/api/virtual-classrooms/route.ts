import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET /api/virtual-classrooms
export async function GET() {
  try {
    const classrooms = await prisma.virtualClassroom.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        _count: {
          select: {
            VirtualClassroomEnrollment: true,
          },
        },
      },
    });

    return NextResponse.json(classrooms);
  } catch (error) {
    console.error("Erreur lors de la récupération des classes virtuelles :", error);
    return new NextResponse("Erreur serveur", { status: 500 });
  }
}

// Bloquer les autres méthodes
export async function POST() {
  return new NextResponse("Méthode non autorisée", { status: 405 });
}
export async function PUT() {
  return new NextResponse("Méthode non autorisée", { status: 405 });
}
export async function DELETE() {
  return new NextResponse("Méthode non autorisée", { status: 405 });
}
