import {db} from "@/lib/db";
import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client"; // Assurez-vous d'importer l'énumération Role

export async function POST(req: Request) {
    try {
        const { userId } = auth();
        if (!userId) {
            return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
        }

        const { firstName, lastName, email, phone, city, school, academicLevel, dateOfBirth } = await req.json();

        const userData = {
            firstName,
            lastName,
            email,
            phone,
            city,
            school,
            academicLevel,
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
            role: Role.STUDENT, // Utilisez l'énumération Role ici
        };

        const existingUser = await db.user.findUnique({
            where: { id: userId }, // Utiliser id au lieu de userId
        });

        const user = existingUser
            ? await db.user.update({
                where: { id: userId }, // Utiliser id au lieu de userId
                data: userData,
            })
            : await db.user.create({
                data: {
                    ...userData,
                    id: userId,
                    password: "defaultPassword123", // Hachez ce mot de passe en production
                },
            });

        return NextResponse.json({ success: true, user });
    } catch (error) {
        console.error("[USER_UPDATE_ERROR]", error);
        return NextResponse.json({ success: false, error: "Erreur lors de la mise à jour du profil." }, { status: 500 });
    }
}
// import { db } from "@/lib/db";
// import { auth } from "@clerk/nextjs";
// import { NextResponse } from "next/server";
// import { Role } from "@prisma/client";

export async function GET(req: Request) {
    try {
        const { userId } = auth();
        if (!userId) {
            return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
        }

        const user = await db.user.findUnique({
            where: { id: userId },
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
