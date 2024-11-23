// C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\courses\[courseId]\free-enroll\route.ts

import { currentUser } from "@clerk/nextjs";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const user = await currentUser();

    // Vérification de l'utilisateur
    if (!user || !user.id) {
      console.error("Utilisateur non authentifié");
      return new NextResponse("Unauthorized", { status: 401 });
    }

    console.log("ID utilisateur :", user.id);
    console.log("ID cours :", params.courseId);

    // Vérifiez si le cours existe
    const course = await prisma.course.findUnique({
      where: { id: params.courseId },
    });

    if (!course) {
      console.error("Cours non trouvé :", params.courseId);
      return new NextResponse("Cours non trouvé", { status: 404 });
    }

    // Vérifiez si le cours est gratuit
    if (!course.isFree) {
      console.error("Cours non gratuit :", course);
      return new NextResponse("Ce cours n'est pas gratuit", { status: 400 });
    }

    // Vérifiez si l'utilisateur est déjà inscrit
    const existingPurchase = await prisma.purchase.findUnique({
      where: {
        clerkId_courseId: {
          clerkId: user.id,
          courseId: course.id,
        },
      },
    });

    if (existingPurchase) {
      console.warn(
        "Tentative de double inscription pour l'utilisateur :",
        user.id,
        params.courseId
      );
      return NextResponse.json({
        message: "Vous êtes déjà inscrit à ce cours",
      });
    }

    // Inscrivez l'utilisateur gratuitement
    await prisma.purchase.create({
      data: {
        clerkId: user.id,
        courseId: course.id,
      },
    });

    console.log("Inscription réussie :", user.id, params.courseId);

    return NextResponse.json({ message: "Inscription réussie" });
  } catch (error) {
    console.error("Erreur lors de l'inscription gratuite :", error);
    return new NextResponse("Erreur interne", { status: 500 });
  }
}
