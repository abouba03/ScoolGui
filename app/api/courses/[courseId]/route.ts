import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";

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
      include: {
        chapters: true,
      },
    });

    if (!course) {
      return new NextResponse("Not found", { status: 401 });
    }

    const deletedCourse = await prisma.course.delete({
      where: {
        id: params.courseId,
      },
    });

    return NextResponse.json(deletedCourse);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function GET() {
  try {
    const categories = await prisma.category.findMany();
    return NextResponse.json(categories);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}
export async function PATCH(
  req: Request,
  context: { params: { courseId: string } }
) {
  try {
    const { userId } = await auth(); // auth() est bien asynchrone
    const courseId = context.params.courseId;
    const body = await req.json();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Récupérer le cours actuel avec les valeurs existantes dans la base de données
    const currentCourse = await prisma.course.findUnique({
      where: {
        id: courseId,
        clerkId: userId,
      },
      include: {
        CourseClasses: {
          select: {
            A: true, // Classe id
            Classe: { select: { id: true, nom: true } },
          },
        },
      },
    });

    if (!currentCourse) {
      return new NextResponse("Course not found", { status: 404 });
    }

    // Déstructurer les champs du body de la requête (par défaut, ils resteront inchangés si non fournis)
    const {
      title = currentCourse.title,  // Utiliser la valeur actuelle si non fournie
      description = currentCourse.description,
      imageUrl = currentCourse.imageUrl,
      categoryId = currentCourse.categoryId,
      isFree = currentCourse.isFree,
      price = currentCourse.price,
      classeIds = currentCourse.CourseClasses.map((cc) => cc.Classe?.id ?? cc.A), // fallback sur A
    } = body;

    const finalPrice = typeof isFree === "boolean" && isFree ? null : price;

    // Trouver les classes à déconnecter et à connecter
    const existingClassIds = currentCourse.CourseClasses.map((cc) => cc.Classe?.id ?? cc.A);
    const classesToDisconnect = existingClassIds.filter((id) => !classeIds.includes(id));
    const classesToConnect = classeIds.filter((id: string) => !existingClassIds.includes(id));

    // Mettre à jour le cours avec les données modifiées
    const updatedCourse = await prisma.course.update({
      where: {
        id: courseId,
        clerkId: userId,
      },
      data: {
        title,
        description,
        imageUrl,
        categoryId,
        isFree: !!isFree,
        price: finalPrice,
        CourseClasses: {
          deleteMany: classesToDisconnect.length
            ? { A: { in: classesToDisconnect } }
            : undefined,
          create: classesToConnect.map((id: string) => ({ A: id })),
        },
      },
      include: {
        CourseClasses: {
          select: {
            A: true,
            Classe: { select: { id: true, nom: true } },
          },
        },
      },
    });

    return NextResponse.json(updatedCourse);
  } catch (error) {
    console.error("[COURSE_ID_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
