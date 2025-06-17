
import { getCurrentUser } from "@/lib/utils/auth";
import { getUserEnrollment } from "@/lib/actions/virtual-classroom";
import { getClassroomAssignments } from "@/lib/actions/assignment";
import DetailsPage from "./_components/details-page";

export default async function AssignmentsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const enrollment = await getUserEnrollment();
  const assignments = enrollment ? await getClassroomAssignments(enrollment.classroomId) : [];

  return (
    <DetailsPage assignments={assignments} enrollment={enrollment} />
  );
}