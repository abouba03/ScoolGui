//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\settings\route.ts

import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client"; // Assurez-vous d'importer l'énumération Role
import { currentUser } from "@clerk/nextjs/server";

export async function POST(req: Request) {
    try {
        const { userId } = auth();
        const user = await currentUser();

        if (!userId) {
            return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
        }

        const { firstName, lastName, email, phone, city, school, academicLevel, image, dateOfBirth } = await req.json();

        const userData = {
            firstName,
            lastName,
            email,
            phone,
            city,
            school,
            image,
            academicLevel,
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
            role: Role.STUDENT, // Utilisez l'énumération Role ici
        };

        // Vérifiez si l'utilisateur existe dans la base de données
        const existingUser = await prisma.user.findUnique({
            where: { clerkId: userId }, // Assurez-vous que 'clerkId' est la colonne correspondant à l'ID Clerk dans votre base de données
        });

        // Mise à jour ou création de l'utilisateur
        const updatedUser = existingUser
            ? await prisma.user.update({
                where: { clerkId: userId },
                data: userData,
            })
            : await prisma.user.create({
                data: {
                    ...userData,
                    clerkId: userId,
                    password: "defaultPassword123", // Assurez-vous de hacher le mot de passe en production
                },
            });

        return NextResponse.json({ success: true, user: updatedUser });
    } catch (error) {
        console.error("[USER_UPDATE_ERROR]", error);
        return NextResponse.json({ success: false, error: "Erreur lors de la mise à jour du profil." }, { status: 500 });
    }
}

export async function GET(req: Request) {
    try {
        const { userId } = auth();
        if (!userId) {
            return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
        }

        // Recherche des informations de l'utilisateur dans la base de données
        const user = await prisma.user.findUnique({
            where: { clerkId: userId }, // Assurez-vous que 'clerkId' correspond à l'ID Clerk
        });

        if (!user) {
            return NextResponse.json({ success: false, error: "Utilisateur non trouvé" }, { status: 404 });
        }

        return NextResponse.json({ success: true, user });
    } catch (error) {
        console.error("[USER_FETCH_ERROR]", error);
        return NextResponse.json({ success: false, error: "Erreur lors de la récupération du profil." }, { status: 500 });
    }
}
