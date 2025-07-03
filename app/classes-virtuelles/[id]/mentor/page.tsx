// page.tsx (Server Component)
import { getCurrentUser } from "@/lib/utils/auth";
import { getUserEnrollment } from "@/lib/actions/virtual-classroom";
import RedirectPayment from "../_components/redirect-payement";
import MentorPageClient from "./_components/MentorPageClient";
import { getActualStatus } from "@/lib/utils/enrollment-status";

export default async function MentorPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const user = await getCurrentUser();
  if (!user) return null;
  const enrollment = await getUserEnrollment();

  // Vérification d'accès à la classe
  if (!enrollment || enrollment.VirtualClassroom.id !== id) {
    return <RedirectPayment />;
  }

  // Vérifier le statut réel de l'abonnement
  const actualStatus = getActualStatus(enrollment);
  
  if (actualStatus !== "ACTIVE") {
    return <RedirectPayment />;
  }

  // Passez les infos nécessaires à MentorPageClient
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10">
      <MentorPageClient
        user={{
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        }}
      />
    </div>
  );
}