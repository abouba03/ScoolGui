import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string; exerciseId: string } }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { favorite, resolved } = body as { favorite?: boolean; resolved?: boolean };

  const status = await prisma.exerciseStatus.upsert({
    where: { userId_exerciseId: { userId: user.id, exerciseId: params.exerciseId } },
    update: {
      ...(typeof favorite === "boolean" ? { favorite } : {}),
      ...(typeof resolved === "boolean" ? { resolved, resolvedAt: resolved ? new Date() : null } : {}),
    },
    create: {
      userId: user.id,
      exerciseId: params.exerciseId,
      favorite: favorite ?? false,
      resolved: resolved ?? false,
      resolvedAt: resolved ? new Date() : null,
    },
  });

  return NextResponse.json({ favorite: status.favorite, resolved: status.resolved });
}
