//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\files\view\[...publicId]\route.ts
import { auth } from "@clerk/nextjs";
import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { currentUser } from "@clerk/nextjs/server";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});


export async function GET(
  req: NextRequest,
  { params }: { params: { publicId: string[] } }
) {
  const user = await currentUser(); // ✅ await obligatoire ici

  if (!user) {
    return console.log("jjjjj");
  }

  const publicId = params.publicId.join("/");
  const signedUrl = cloudinary.url(publicId, {
    type: "authenticated",
    resource_type: "image", // ou "auto"
    sign_url: true,
    secure: true,
  });

  return NextResponse.redirect(signedUrl);
}