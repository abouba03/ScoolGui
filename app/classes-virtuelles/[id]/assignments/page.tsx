import { getCurrentUser } from "@/lib/utils/auth";
import { getUserEnrollment } from "@/lib/actions/virtual-classroom";
import { getClassroomAssignments } from "@/lib/actions/assignment";
import DetailsPage from "./_components/details-page";
import { getActualStatus } from "@/lib/utils/enrollment-status";
import RedirectPayment from "../_components/redirect-payement";

export default async function AssignmentsPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;

  const enrollment = await getUserEnrollment();

  // ✅ Vérification stricte du statut actif
  if (!enrollment || enrollment.VirtualClassroom.id !== params.id) {
    return <RedirectPayment />;
  }

  // Vérifier le statut réel de l'abonnement
  const actualStatus = getActualStatus(enrollment);
  
  if (actualStatus !== "ACTIVE") {
    return <RedirectPayment />;
  }

  const assignments = await getClassroomAssignments(enrollment.VirtualClassroom.id);

  return <DetailsPage assignments={assignments} enrollment={enrollment} />;
}