import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";

// ❌ Plus besoin d'importer Mux

export async function DELETE(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const { userId } = auth();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const course = await prisma.course.findUnique({
      where: {
        id: params.courseId,
        clerkId: userId,
      },
      // ❌ Retirer l'include de muxData
      include: {
        chapters: true,
      },
    });

    if (!course) {
      return new NextResponse("Not found", { status: 401 });
    }

    // ✅ Si besoin, tu peux supprimer les fichiers Cloudinary ici
    // (non obligatoire tant que tu gères le coût de la bande passante)

    const deletedCourse = await prisma.course.delete({
      where: {
        id: params.courseId,
      },
    });

    return NextResponse.json(deletedCourse);
  } catch (error) {
    console.log("[COURSE_ID_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function GET() {
  try {
    const categories = await prisma.category.findMany();
    return NextResponse.json(categories);
  } catch (error) {
    console.log("[CATEGORIES_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const { userId } = auth();
    const { courseId } = params;
    const values = await req.json();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const isFree = typeof values.isFree === "boolean" ? values.isFree : false;
    const price = isFree ? null : values.price;

    console.log("Requête PATCH reçue :", values);
    console.log("Calcul : Gratuit =", isFree, ", Prix =", price);

    const course = await prisma.course.update({
      where: {
        id: courseId,
        clerkId: userId,
      },
      data: {
        ...values,
        price,
        isFree,
      },
    });

    console.log("Cours mis à jour :", course);

    return NextResponse.json(course);
  } catch (error) {
    console.error("[COURSE_ID_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
