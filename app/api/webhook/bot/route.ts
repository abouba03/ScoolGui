import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

// Route webhook pour recevoir la confirmation du bot WhatsApp
export async function POST(req: NextRequest) {
  try {
    // Vérifier le token secret
    const authHeader = req.headers.get("authorization");
    const expectedToken = `Bearer ${process.env.BOT_API_SECRET}`;

    if (authHeader !== expectedToken) {
      console.error("[BOT_WEBHOOK] Unauthorized:", authHeader);
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { announcementId, sentCount, failedCount, status, error } = body;

    console.log("[BOT_WEBHOOK] Received update:", body);

    if (!announcementId) {
      return NextResponse.json({ error: "announcementId required" }, { status: 400 });
    }

    // Mettre à jour l'annonce avec les résultats
    const updateData: any = {
      updatedAt: new Date()
    };

    if (status) {
      updateData.status = status;
      
      if (status === "SENT") {
        updateData.sentAt = new Date();
        updateData.sentCount = sentCount || 0;
        updateData.failedCount = failedCount || 0;
      } else if (status === "FAILED") {
        // Garder les compteurs existants si fournis
        if (sentCount !== undefined) updateData.sentCount = sentCount;
        if (failedCount !== undefined) updateData.failedCount = failedCount;
      }
    }

    const announcement = await prisma.announcementBot.update({
      where: { id: announcementId },
      data: updateData
    });

    console.log("[BOT_WEBHOOK] Updated announcement:", announcement.id, announcement.status);

    return NextResponse.json({ 
      success: true,
      message: "Announcement updated successfully"
    });
  } catch (error: any) {
    console.error("[BOT_WEBHOOK] Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal error" },
      { status: 500 }
    );
  }
}
