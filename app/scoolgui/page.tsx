import { addUserToDatabase } from "@/services/userService";
import { auth, UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { scoolGuiInfo } from "@/components/chat-data-info";
import { Chatbot } from "@/components/chat-bot";
import { UserInfoSlides } from "@/components/user-info-slides";
import { prisma } from "@/lib/db";

export default async function FormationPage() {
  const authData = await auth();
  const userId = authData?.userId;

  if (!userId) {
    redirect("/");
  }

  const user = await currentUser();
  const ApiBot = process.env.NEXT_PUBLIC_CHAT_API_URL;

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
    <main className="max-h-screen flex items-center justify-center flex-col bg-background px-6 pt-16">
      <div className="max-w-3xl w-full bg-card text-card-foreground shadow-xl rounded-xl p-10 text-center space-y-6 border border-border">
        {/* ✅ Avatar */}
        <div className="flex justify-center">
          <Image
            src={user?.imageUrl || "/default-avatar.png"}
            alt="Avatar"
            width={80}
            height={80}
            className="rounded-full border shadow"
          />
        </div>

        {/* ✅ Titre */}
        <h1 className="text-3xl font-bold">
          Bienvenue,{" "}
          <span className="text-primary">
            {user?.firstName} {user?.lastName}
          </span>{" "}
          !
        </h1>

        {/* ✅ Description */}
        <p className="text-muted-foreground text-md">
          🎓 Vous êtes maintenant connecté à <strong>ScoolGui</strong>, votre plateforme d&apos;apprentissage en ligne.
        </p>

        {/* ✅ Email */}
        <div className="space-y-2">
          <Badge variant="outline">
            Email : {user?.emailAddresses[0]?.emailAddress}
          </Badge>
        </div>

        {/* ✅ Bouton */}
        <div className="mt-6">
          <Link href="/scoolgui/classes-virtuelles">
            <Button size="sm" className="w-full rounded-full">
              Commencer à explorer les cours
            </Button>
          </Link>
        </div>
      </div>

      {/* Chatbot (conservé) */}
      {/* <Chatbot
        apiUrl={ApiBot || ""}
        companyInfo={scoolGuiInfo}
      /> */}
    </main>
  );
}