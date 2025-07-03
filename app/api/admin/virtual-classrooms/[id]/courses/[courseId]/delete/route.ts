import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";

export async function POST(
  req: Request,
  { params }: { params: { classroomId: string; courseId: string } }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await prisma.virtualCourse.delete({ where: { id: params.courseId } });
  return NextResponse.json({ ok: true });
}
