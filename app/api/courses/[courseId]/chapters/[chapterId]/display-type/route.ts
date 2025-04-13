//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\courses\[courseId]\chapters\[chapterId]\display-type\route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(req: Request, { params }: { params: { chapterId: string } }) {
  try {
    const body = await req.json();
    const { displayType } = body;

    const updated = await prisma.chapter.update({
      where: { id: params.chapterId },
      data: { displayType }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.log("[CHAPTER_DISPLAY_TYPE_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
