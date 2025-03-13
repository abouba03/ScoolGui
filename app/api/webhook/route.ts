import Stripe from "stripe";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.text();

  // Utilise await pour récupérer les headers
  const headersList = await headers();
  const signature = headersList.get("Stripe-Signature") as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error: any) {
    console.error("Webhook signature verification failed:", error.message);
    return new NextResponse(`Webhook Error: ${error.message}`, { status: 400 });
  }

  const session = event.data.object as Stripe.Checkout.Session;

  // Log l'événement reçu
  console.log("Webhook received:", event.type);
  console.log("Session metadata:", session.metadata);

  // Gérer l'événement "checkout.session.completed"
  if (event.type === "checkout.session.completed") {
    const userId = session.metadata?.userId;
    const courseId = session.metadata?.courseId;
    const examenId = session.metadata?.examenId;

    // Vérifier que les métadonnées nécessaires sont présentes
    if (!userId) {
      console.error("Webhook Error: Missing userId in metadata");
      return new NextResponse("Webhook Error: Missing userId in metadata", { status: 400 });
    }

    if (!courseId && !examenId) {
      console.error("Webhook Error: Missing courseId or examenId in metadata");
      return new NextResponse("Webhook Error: Missing courseId or examenId in metadata", { status: 400 });
    }

    try {
      // Enregistrer l'achat dans la base de données
      if (courseId) {
        await prisma.purchase.create({
          data: {
            courseId: courseId,
            clerkId: userId,
          },
        });
        console.log(`Purchase recorded for course: ${courseId}`);
      } else if (examenId) {
        await prisma.purchase.create({
          data: {
            examenId: examenId,
            clerkId: userId,
          },
        });
        console.log(`Purchase recorded for examen: ${examenId}`);
      }
    } catch (error) {
      console.error("Error recording purchase:", error);
      return new NextResponse("Internal Server Error", { status: 500 });
    }
  }

  // Répondre à Stripe pour confirmer la réception de l'événement
  return new NextResponse(null, { status: 200 });
}