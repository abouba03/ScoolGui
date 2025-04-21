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
        classes: true, // Inclure les classes liées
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
      classeIds = currentCourse.classes.map((classe) => classe.id), // Si les classeIds sont absents, utiliser celles actuelles
    } = body;

    const finalPrice = typeof isFree === "boolean" && isFree ? null : price;

    // Trouver les classes à déconnecter et à connecter
    const classesToDisconnect = currentCourse.classes.filter(
      (classe) => !classeIds.includes(classe.id)
    );
    const classesToConnect = classeIds.filter(
      (id: string) => !currentCourse.classes.some((classe) => classe.id === id)
    );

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
        classes: {
          connect: classesToConnect.map((id: string) => ({ id })),
          disconnect: classesToDisconnect.map((classe) => ({ id: classe.id })),
        },
      },
      include: {
        classes: true,
      },
    });

    return NextResponse.json(updatedCourse);
  } catch (error) {
    console.error("[COURSE_ID_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
