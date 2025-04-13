import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import path from "path";


cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file") as File;
  const originalName = formData.get("filename") as string;

  if (!file || !originalName) {
    return NextResponse.json({ error: "Fichier manquant" }, { status: 400 });
  }

  const extension = path.extname(originalName);
  const baseName = path.basename(originalName, extension);
  const publicId = `scoolgui/attachments/${baseName}-${Date.now()}${extension}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  return new Promise((resolve) => {
    cloudinary.uploader
      .upload_stream(
        {
          resource_type: "raw",
          public_id: publicId,
          overwrite: true,
          use_filename: false,
          unique_filename: false,
        },
        (error, result) => {
          if (error || !result) {
            console.error("[UPLOAD ERROR]", error);
            resolve(
              NextResponse.json({ error: "Échec de l'upload" }, { status: 500 })
            );
          } else {
            resolve(
              NextResponse.json({
                url: result.secure_url,
                name: originalName,
              })
            );
          }
        }
      )
      .end(buffer);
  });
}
