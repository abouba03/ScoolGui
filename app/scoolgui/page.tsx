import { addUserToDatabase } from "@/services/userService";
import { auth } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { UserInfoSlides } from "@/components/user-info-slides";
import { WelcomeHero } from "./_components/welcome-hero";
import { prisma } from "@/lib/db";

export default async function FormationPage() {
  const authData = await auth();
  const userId = authData?.userId;

  if (!userId) {
    redirect("/");
  }

  const user = await currentUser();

  if (userId && user) {
    const fullName = user.firstName || "";
    const email = user.emailAddresses[0]?.emailAddress || "";
    const image = user.imageUrl || "";
    await addUserToDatabase(userId, fullName, email, image);
  }

  // Vérifier les infos utilisateur dans la base de données
  const dbUser = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: {
      firstName: true,
      lastName: true,
      phone: true,
      dateOfBirth: true,
      city: true,
      school: true,
      academicLevel: true
    }
  });

  // Vérifier si les infos importantes manquent
  const isMissingInfo = !dbUser?.firstName || 
                        !dbUser?.lastName || 
                        !dbUser?.phone ||
                        !dbUser?.dateOfBirth ||
                        !dbUser?.city ||
                        !dbUser?.school ||
                        !dbUser?.academicLevel;

  // Si les infos manquent, afficher le formulaire en slides
  if (isMissingInfo) {
    return (
      <main className="min-h-screen flex items-center justify-center flex-col bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-6  pb-16">
        <div className="mb-8 text-center max-w-md">
          <h1 className="text-3xl font-bold mb-2 text-gray-900">Complétez votre profil</h1>
          <p className="text-gray-600 text-sm">
            Quelques informations pour personnaliser votre expérience ScoolGui
          </p>
        </div>

        <UserInfoSlides 
          userId={userId}
          existingData={dbUser ? {
            ...dbUser,
            dateOfBirth: dbUser.dateOfBirth ? dbUser.dateOfBirth.toISOString().split('T')[0] : null
          } : undefined}
        />
      </main>
    );
  }

  // Sinon, afficher le message de bienvenue
  return (
    <WelcomeHero
      firstName={user?.firstName}
      lastName={user?.lastName}
      imageUrl={user?.imageUrl}
      email={user?.emailAddresses[0]?.emailAddress}
    />
  );
}