import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file") as File;
  const filename = formData.get("filename") as string;

  if (!file || !filename) {
    return NextResponse.json({ error: "Fichier manquant" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  return new Promise((resolve) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "scoolgui/chapters",
          resource_type: "video",
          use_filename: true,
          unique_filename: true,
        },
        (error, result) => {
          if (error || !result) {
            console.error("[UPLOAD VIDEO ERROR]", error);
            resolve(
              NextResponse.json({ error: "Échec upload vidéo" }, { status: 500 })
            );
          } else {
            resolve(
              NextResponse.json({
                url: result.secure_url,
                name: filename,
              })
            );
          }
        }
      )
      .end(buffer);
  });
}
