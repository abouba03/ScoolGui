// lib/utils/auth.ts
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";
import { redirect } from "next/navigation";

export async function getCurrentUser() {
  const { userId } = await auth();

  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: {
      id: true,
      email: true,
      role: true,
      firstName: true,
      lastName: true,
      clerkId: true
    }
  });

  return user;
}

export async function checkAdminAccess() {
  const user = await getCurrentUser();

  if (!user || user.role !== Role.ADMIN) {
    redirect("/unauthorized");
  }
}
