import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getMentorAccess, mentorAccessError } from "@/lib/mentor-access";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const access = await getMentorAccess(params.id);
  if (!access.authorized) {
    const result = mentorAccessError(access.user, access.classroom);
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  if (!access.user?.clerkId) {
    return NextResponse.json({ error: "Profil utilisateur incomplet." }, { status: 403 });
  }

  const conversations = await prisma.chatConversation.findMany({
    where: {
      clerkId: access.user.clerkId,
      virtualClassroomId: params.id,
    },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, updatedAt: true },
  });
  return NextResponse.json({ conversations });
}

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const access = await getMentorAccess(params.id);
  if (!access.authorized) {
    const result = mentorAccessError(access.user, access.classroom);
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  if (!access.user?.clerkId) {
    return NextResponse.json({ error: "Profil utilisateur incomplet." }, { status: 403 });
  }

  const conversation = await prisma.chatConversation.create({
    data: {
      clerkId: access.user.clerkId,
      virtualClassroomId: params.id,
      title: "Nouvelle discussion",
    },
    select: { id: true, title: true, updatedAt: true },
  });
  return NextResponse.json({ conversation }, { status: 201 });
}
