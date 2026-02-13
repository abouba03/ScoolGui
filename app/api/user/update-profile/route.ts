import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { firstName, lastName, phone, dateOfBirth, city, school, academicLevel } = body;

    // Valider les données
    if (!firstName?.trim() || !lastName?.trim()) {
      return NextResponse.json(
        { error: 'Nom et prénom requis' },
        { status: 400 }
      );
    }

    // Mettre à jour l'utilisateur
    const user = await prisma.user.update({
      where: { clerkId },
      data: {
        firstName: firstName?.trim() || undefined,
        lastName: lastName?.trim() || undefined,
        phone: phone?.trim() || undefined,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        city: city?.trim() || undefined,
        school: school?.trim() || undefined,
        academicLevel: academicLevel?.trim() || undefined
      }
    });

    return NextResponse.json(user, { status: 200 });
  } catch (error: any) {
    console.error('Erreur mise à jour profil:', error);
    return NextResponse.json(
      { error: error.message || 'Erreur serveur' },
      { status: 500 }
    );
  }
}
