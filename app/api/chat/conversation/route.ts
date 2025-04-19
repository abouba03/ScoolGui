import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs";

export async function GET(req: Request) {
  const { userId } = auth();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Se um ID foi fornecido, retorna essa conversa específica
    if (id) {
      const conversation = await prisma.chatConversation.findUnique({
        where: { id, clerkId: userId },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      });

      if (!conversation) {
        return NextResponse.json(
          { error: "Conversation not found" },
          { status: 404 }
        );
      }

      return NextResponse.json(conversation);
    }

    // Se nenhum ID foi fornecido, verifica se já existe alguma conversa
    const existingConversation = await prisma.chatConversation.findFirst({
      where: { clerkId: userId },
      orderBy: { createdAt: "desc" },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });

    // Retorna a conversa existente se encontrada
    if (existingConversation) {
      return NextResponse.json(existingConversation);
    }

    // Não cria nova conversa automaticamente aqui - isso deve ser feito pelo frontend
    return NextResponse.json(
      { error: "No conversation found" },
      { status: 404 }
    );
  } catch (error) {
    console.error("Error getting conversation:", error);
    return NextResponse.json(
      { error: "Failed to get conversation" },
      { status: 500 }
    );
  }
}

export async function POST() {
  const { userId } = auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const newConversation = await prisma.chatConversation.create({
      data: {
        clerkId: userId,
        title: "Nouvelle conversation",
        messages: {
          create: [
            {
              role: "model",
              content:
                "Bonjour! Comment puis-je vous aider aujourd'hui concernant notre plateforme éducative?",
            },
          ],
        },
      },
      include: { messages: true },
    });

    return NextResponse.json(newConversation);
  } catch (error) {
    console.error("Error creating conversation:", error);
    return NextResponse.json(
      { error: "Failed to create conversation" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const { userId } = auth();
  const { id, title } = await req.json();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const updatedConversation = await prisma.chatConversation.update({
      where: { id, clerkId: userId },
      data: { title },
    });

    return NextResponse.json(updatedConversation);
  } catch (error) {
    console.error("Error updating conversation:", error);
    return NextResponse.json(
      { error: "Failed to update conversation" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const { userId } = auth();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!userId || !id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Primeiro verifica se a conversa pertence ao usuário
    const conversation = await prisma.chatConversation.findUnique({
      where: { id, clerkId: userId },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 }
      );
    }

    // Exclui a conversa (as mensagens serão excluídas em cascata)
    await prisma.chatConversation.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting conversation:", error);
    return NextResponse.json(
      { error: "Failed to delete conversation" },
      { status: 500 }
    );
  }
}
