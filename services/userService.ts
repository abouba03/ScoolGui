import { prisma } from '@/lib/db';

export const addUserToDatabase = async (clerkId?: string, firstName?: string, email?: string, image?: string) => {
  if (!clerkId) {
      console.error("❌ Erreur : clerkId est undefined !");
      throw new Error("clerkId est requis");
  }

  console.log("✅ Données reçues pour l'ajout :", { clerkId, firstName, email, image });

  try {
      const user = await prisma.user.upsert({
          where: { clerkId },
          update: { firstName: firstName ?? "", email: email ?? "", image: image ?? "" },
          create: { clerkId, firstName: firstName ?? "", email: email ?? "", image: image ?? "" },
      });
      return user;
  } catch (error) {
      console.error("❌ Erreur lors de l'ajout de l'utilisateur :", error);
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