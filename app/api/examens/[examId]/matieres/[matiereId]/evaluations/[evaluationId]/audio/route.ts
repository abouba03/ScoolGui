import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary"; // Importer la configuration Cloudinary
import { Readable } from "stream";

export async function POST(
  req: Request,
  { params }: { params: { examId: string; matiereId: string; evaluationId: string } }
) {
  try {
    const { evaluationId } = params;
    const data = await req.formData();
    const file = data.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "Aucun fichier fourni." }, { status: 400 });
    }

    // Convertir le fichier en un flux lisible (Readable Stream)
    const buffer = Buffer.from(await file.arrayBuffer());
    const readableStream = new Readable();
    readableStream.push(buffer);
    readableStream.push(null);

    // Upload du fichier vers Cloudinary
    const uploadResult = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const uploadStream = cloudinary.v2.uploader.upload_stream(
        { resource_type: "auto" }, // auto détecte le type de fichier
        (err: cloudinary.UploadApiErrorResponse | undefined, result: { secure_url: string } | undefined) => {
          if (err) {
            reject(err);
          } else {
            resolve(result as { secure_url: string });
          }
        }
      );

      // Envoyer le flux au téléversement Cloudinary
      readableStream.pipe(uploadStream);
    });

    // Retourner l'URL publique du fichier
    return NextResponse.json({
      message: "Fichier audio téléchargé avec succès.",
      audioUrl: uploadResult.secure_url,
    }, { status: 201 });

  } catch (error) {
    console.error("Erreur lors de l'upload du fichier audio :", error);
    return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
  }
}
