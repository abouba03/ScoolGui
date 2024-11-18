import { prisma } from '@/lib/db';

export const addUserToDatabase = async (clerkId: string, firstName: string, email: string, image: string) => {
  try {
    const user = await prisma.user.upsert({
      where: { clerkId },
      update: {
        firstName,
        email,
        image
      },
      create: {
        clerkId,
        firstName,
        email,
        image
      },
    });
    return user;
  } catch (error) {
    console.error("Error adding user to database:", error);
    throw error;
  }
};



export const getUserFromDatabase = async (clerkId: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: { clerkId }
    });
    return user;
  } catch (error) {
    console.error("Erreur lors de la récupération de l'utilisateur de la base de données:", error);
    throw error;
  }
};