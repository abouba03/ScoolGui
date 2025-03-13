//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\examens\[examId]\matieres\[matiereId]\evaluations\[evaluationId]\fichier\route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { v2 as cloudinaryV2 } from "cloudinary";

cloudinaryV2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: NextRequest, { params }: { params: { examId: string, matiereId: string, evaluationId: string } }) {
    try {
      console.log("📥 Requête reçue pour fichier :", params);
  
      // ✅ Récupérer le JSON envoyé
      const { userId, exerciceId, fichierUrl } = await req.json();
  
      if (!fichierUrl || !userId || !exerciceId) {
        return NextResponse.json({ error: "Données invalides." }, { status: 400 });
      }
  
      console.log("🔎 Données extraites :", { fichierUrl, userId, exerciceId });
  
      // ✅ Vérifier si l'utilisateur a une évaluation
      const userEvaluation = await prisma.userEvaluation.findFirst({
        where: { userId, evaluationId: params.evaluationId },
      });
  
      if (!userEvaluation) {
        return NextResponse.json({ error: "Évaluation utilisateur non trouvée." }, { status: 404 });
      }
  
      // ✅ Enregistrer la réponse avec l'URL du fichier
      await prisma.evaluationReponse.create({
        data: {
          userId,
          evaluationId: params.evaluationId,
          exerciceId,
          fichierUrl,
          userEvaluationId: userEvaluation.id,
        },
      });
  
      console.log("✅ Fichier enregistré en base de données :", fichierUrl);
  
      return NextResponse.json({ message: "Fichier enregistré avec succès.", fichierUrl }, { status: 200 });
  
    } catch (error) {
      console.error("❌ Erreur API :", error);
      return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
    }
  }