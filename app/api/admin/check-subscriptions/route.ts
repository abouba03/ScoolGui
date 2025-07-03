import { NextResponse } from "next/server";
import { updateExpiredSubscriptions } from "@/lib/utils/subscription";

export async function POST() {
  try {
    const updatedCount = await updateExpiredSubscriptions();
    
    return NextResponse.json({ 
      success: true, 
      message: `${updatedCount} abonnements mis à jour`,
      updatedCount 
    });
  } catch (error) {
    console.error("Erreur lors de la vérification des abonnements:", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Permet aussi d'appeler via GET pour les tâches cron
  return POST();
}
