import Stripe from "stripe";
import { currentUser } from "@clerk/nextjs";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";

export async function POST(
  req: Request,
  { params }: { params: { examId: string } }
) {
  try {
    // Récupérer l'utilisateur actuel
    const user = await currentUser();

    // Vérifier si l'utilisateur est authentifié
    if (!user || !user.id || !user.emailAddresses?.[0]?.emailAddress) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Récupérer l'examen
    const examen = await prisma.examen.findUnique({
      where: {
        id: params.examId,
      },
    });

    // Vérifier si l'examen existe
    if (!examen) {
      return new NextResponse("Examen not found", { status: 404 });
    }

    // Vérifier si l'examen est gratuit
    if (examen.isFree) {
      return new NextResponse("This exam is free", { status: 400 });
    }

    // Vérifier si l'utilisateur a déjà acheté cet examen
    const purchase = await prisma.purchase.findUnique({
      where: {
        clerkId_examenId: {
          clerkId: user.id,
          examenId: params.examId,
        },
      },
    });

    if (purchase) {
      return new NextResponse("Already purchased", { status: 400 });
    }

    // Créer les éléments de la session Stripe
    const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = [
      {
        quantity: 1,
        price_data: {
          currency: "EUR", // ou "USD" selon ta devise
          product_data: {
            name: examen.nom,
            description: examen.description || "Accès à l'examen",
          },
          unit_amount: Math.round(examen.prix! * 100), // Convertir en centimes
        },
      },
    ];

    // Récupérer ou créer un client Stripe
    let stripeCustomer = await prisma.stripeCustomer.findUnique({
      where: {
        clerkId: user.id,
      },
      select: {
        stripeCustomerId: true,
      },
    });

    if (!stripeCustomer) {
      const customer = await stripe.customers.create({
        email: user.emailAddresses[0].emailAddress,
      });

      stripeCustomer = await prisma.stripeCustomer.create({
        data: {
          clerkId: user.id,
          stripeCustomerId: customer.id,
        },
      });
    }

    // Créer la session de paiement Stripe
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomer.stripeCustomerId,
      line_items,
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/scoolgui/tests/${examen.id}?success=1`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/scoolgui/tests/${examen.id}?canceled=1`,
      metadata: {
        examenId: examen.id,
        userId: user.id,
      },
    });

    // Retourner l'URL de la session Stripe
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.log("[EXAMEN_CHECKOUT_ERROR]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}