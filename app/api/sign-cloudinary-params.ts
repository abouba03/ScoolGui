import { NextRequest, NextResponse } from "next/server";
import cloudinary from "cloudinary";

// Configurez Cloudinary avec les informations d'authentification
cloudinary.v2.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Générer la signature pour l'upload sécurisé
export async function GET(req: NextRequest) {
  try {
    const timestamp = Math.floor(new Date().getTime() / 1000); // Timestamp actuel
    const signature = cloudinary.v2.utils.api_sign_request(
      { timestamp }, // Paramètre à inclure dans la signature
      process.env.CLOUDINARY_API_SECRET! // Votre clé secrète Cloudinary
    );

    // Retourner la signature avec le timestamp
    return NextResponse.json({
      signature,
      timestamp,
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    });
  } catch (error) {
    console.error("Erreur lors de la génération de la signature:", error);
    return NextResponse.json({ message: "Erreur de signature" }, { status: 500 });
  }
}
