// app/classes-virtuelles/[id]/chat/page.tsx
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/utils/auth";
import { getUserEnrollment } from "@/lib/actions/virtual-classroom";
import ChatClient from "./_components/ChatClient";
import RedirectPayment from "../_components/redirect-payement";
import { getActualStatus } from "@/lib/utils/enrollment-status";

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/unauthorized");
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

  const userName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Utilisateur";

  return (
    <ChatClient
      userId={user.id}
      userName={userName}
      classroomId={enrollment.VirtualClassroom.id}
      classroomName={enrollment.VirtualClassroom.name}
    />
  );
}
