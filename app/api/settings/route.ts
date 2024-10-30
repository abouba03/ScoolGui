import prisma from '@/lib/prisma';
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { firstName, lastName, email, phone, city, school, academicLevel, dateOfBirth, password, role } = await req.json();

        // Valider et ajouter des valeurs par défaut si nécessaire
        const userData = {
            firstName,
            lastName,
            email,
            phone,
            city,
            school,
            academicLevel,
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
            password: password || "defaultPassword123", // Remplacez par un mot de passe généré ou crypté
            role: role || "STUDENT" // Assigner un rôle par défaut si non fourni
        };

        const user = await prisma.user.create({
            data: userData,
        });

        return NextResponse.json({ success: true, user });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ success: false, error: "Erreur lors de la création de l'utilisateur." });
    }
}
