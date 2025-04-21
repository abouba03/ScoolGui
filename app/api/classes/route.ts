// app/api/classes/route.ts
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const classes = await prisma.classe.findMany({
      orderBy: { nom: "asc" },
    });

    return NextResponse.json({ success: true, classes });
  } catch (error) {
    console.error("[CLASSES_FETCH_ERROR]", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de la récupération des classes." },
      { status: 500 }
    );
  }
}
