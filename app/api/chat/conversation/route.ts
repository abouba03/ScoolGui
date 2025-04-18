import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs";

export async function GET() {
  const { userId } = auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Para verificar se já existe uma conversa
    const existingConversation = await prisma.chatConversation.findFirst({
      where: { clerkId: userId },
      orderBy: { createdAt: "desc" },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          select: {
            role: true,
            content: true,
            createdAt: true,
          },
        },
      },
    });

    if (existingConversation) {
      return NextResponse.json(existingConversation);
    }

    // Para criar nova conversa com mensagem inicial
    const newConversation = await prisma.chatConversation.create({
      data: {
        clerkId: userId,
        title: "Nouvelle conversation",
        messages: {
          create: [
            {
              role: "model",
              content:
                "Bonjour, je suis ScoolGuiBOT. Comment puis-je t'aider aujourd'hui?",
            },
          ],
        },
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          select: {
            role: true,
            content: true,
            createdAt: true,
          },
        },
      },
    });

    return NextResponse.json(newConversation);
  } catch (error) {
    console.error("Error getting conversation:", error);
    return NextResponse.json(
      { error: "Failed to get conversation" },
      { status: 500 }
    );
  }
}
