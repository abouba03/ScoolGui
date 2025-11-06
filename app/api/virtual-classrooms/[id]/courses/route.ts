import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const courses = await prisma.virtualCourse.findMany({
    where: { classroomId: params.id },
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });

  return NextResponse.json(courses);
}