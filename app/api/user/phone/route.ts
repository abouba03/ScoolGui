import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const { phone } = await req.json();

    if (!phone || !phone.startsWith('+')) {
      return NextResponse.json(
        { error: "Format invalide: le numéro doit commencer par +" },
        { status: 400 }
      );
    }

    if (phone.length < 10 || phone.length > 20) {
      return NextResponse.json(
        { error: "Numéro invalide: entre 10 et 20 caractères" },
        { status: 400 }
      );
    }

    // Mettre à jour le numéro
    const user = await prisma.user.update({
      where: { clerkId },
      data: { phone },
      select: { id: true, email: true, phone: true }
    });

    return NextResponse.json({
      success: true,
      message: "Numéro ajouté avec succès",
      user
    });
  } catch (error: any) {
    console.error("[USER_PHONE_POST]", error);
    return NextResponse.json(
      { error: error.message || "Erreur interne" },
      { status: 500 }
    );
  }
}
