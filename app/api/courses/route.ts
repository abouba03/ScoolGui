import { prisma } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const user = await currentUser(); // Récupérer l'utilisateur authentifié

        if (!user || !user.id) {
            console.log("Utilisateur non authentifié ou ID manquant");
            return new NextResponse("Unauthorized", { status: 401 }); // Retourner une erreur 401
        }

        const userId = user.id; // Utiliser l'ID de l'utilisateur
        const { title } = await req.json();

        const userExists = await prisma.user.findUnique({
            where: { clerkId: userId }, // Utilisation de 'clerkId'
        });

        if (!userExists) {
            return new NextResponse("User not found", { status: 404 });
        }

        // Créer le cours et établir la relation avec l'utilisateur
        const course = await prisma.course.create({
            data: {
                clerkId: userId, // Utiliser 'clerkId' pour identifier l'utilisateur
                title,
                user: { // Ajouter la relation avec l'utilisateur
                    connect: { id: userExists.id }, // Relier l'utilisateur au cours en utilisant l'ID
                },
            },
        });

        return NextResponse.json(course); // Retourner le cours créé
    } catch (error) {
        console.log("[COURSES] Error:", error); // Log pour débogage
        return new NextResponse("Internal Error", { status: 500 });
    }
}
