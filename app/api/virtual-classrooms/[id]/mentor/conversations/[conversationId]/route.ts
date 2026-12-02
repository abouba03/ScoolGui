import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getMentorAccess, mentorAccessError } from "@/lib/mentor-access";
import { isMentorSource } from "@/lib/mentor-sources";

type RouteParams = { id: string; conversationId: string };

function getMetadata(value: unknown) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { sources: [], suggestedReplies: [] };
  }
  const metadata = value as Record<string, unknown>;
  const sources = Array.isArray(metadata.sources)
    ? metadata.sources.filter(isMentorSource)
    : [];
  const suggestedReplies = Array.isArray(metadata.suggestedReplies)
    ? metadata.suggestedReplies.filter(
        (reply): reply is string => typeof reply === "string"
      )
    : [];
  return { sources, suggestedReplies };
}

async function findOwnedConversation(
  id: string,
  conversationId: string,
  clerkId: string
) {
  return prisma.chatConversation.findFirst({
    where: {
      id: conversationId,
      clerkId,
      virtualClassroomId: id,
    },
    select: { id: true, title: true, updatedAt: true },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: RouteParams }
) {
  const access = await getMentorAccess(params.id);
  if (!access.authorized) {
    const result = mentorAccessError(access.user, access.classroom);
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  if (!access.user?.clerkId) {
    return NextResponse.json({ error: "Profil utilisateur incomplet." }, { status: 403 });
  }

  const conversation = await findOwnedConversation(
    params.id,
    params.conversationId,
    access.user.clerkId
  );
  if (!conversation) {
    return NextResponse.json({ error: "Discussion introuvable." }, { status: 404 });
  }

  const messages = await prisma.chatMessage.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      role: true,
      content: true,
      metadata: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    conversation,
    messages: messages.map((message) => ({
      id: message.id,
      role: message.role === "user" ? "user" : "assistant",
      content: message.content,
      createdAt: message.createdAt,
      ...getMetadata(message.metadata),
    })),
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: RouteParams }
) {
  const access = await getMentorAccess(params.id);
  if (!access.authorized) {
    const result = mentorAccessError(access.user, access.classroom);
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  if (!access.user?.clerkId) {
    return NextResponse.json({ error: "Profil utilisateur incomplet." }, { status: 403 });
  }

  const conversation = await findOwnedConversation(
    params.id,
    params.conversationId,
    access.user.clerkId
  );
  if (!conversation) {
    return NextResponse.json({ error: "Discussion introuvable." }, { status: 404 });
  }

  await prisma.chatConversation.delete({ where: { id: conversation.id } });
  return NextResponse.json({ success: true });
}
