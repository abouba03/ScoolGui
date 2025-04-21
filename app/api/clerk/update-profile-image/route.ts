// app/api/clerk/update-profile-image/route.ts
import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { imageUrl } = await req.json();

  try {
    const res = await fetch(`https://api.clerk.com/v1/users/${user.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
      },
      body: JSON.stringify({ image_url: imageUrl }),
    });

    if (!res.ok) {
      throw new Error("Erreur Clerk");
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erreur Clerk:", error);
    return NextResponse.json({ error: "Échec de la mise à jour Clerk" }, { status: 500 });
  }
}
