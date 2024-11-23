// C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\courses\[courseId]\route.ts
import Mux from "@mux/mux-node"
import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";
import { useId } from "react";


const { Video } = new Mux(
    process.env.MUX_TOKEN_ID!,
    process.env.MUX_TOKEN_SECRET!,
);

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
                chapters: {
                    include: {
                        muxData: true,
                    }
                }
            }
        });

        if (!course) {
            return new NextResponse("Not found", { status: 401 });
        }

        for (const chapter of course.chapters) {
            if (chapter.muxData?.assetId) {
                await Video.Assets.del(chapter.muxData.assetId);
            }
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
        const categories = await prisma.category.findMany(); // Récupérer toutes les catégories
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
                price,
                isFree,
                ...values,
            },
        });

        console.log("Cours mis à jour :", course);

        return NextResponse.json(course);
    } catch (error) {
        console.error("[COURSE_ID_PATCH]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
