// app/api/upload/image/route.ts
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

  if (!file) {
    return NextResponse.json({ error: "No file received" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  return new Promise((resolve) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "scoolgui/courses/image",
          resource_type: "image",
          access_mode: "public", // ou "authenticated" si tu veux le rendre privé
        },
        (error, result) => {
          if (error || !result) {
            console.error("[UPLOAD_ERROR]", error);
            resolve(
              NextResponse.json({ error: "Upload failed" }, { status: 500 })
            );
          } else {
            resolve(
              NextResponse.json({
                url: result.secure_url, // ✅ on renvoie le lien complet
              })
            );
          }
        }
      )
      .end(buffer);
  });
}
