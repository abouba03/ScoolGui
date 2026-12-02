import { notFound, redirect } from "next/navigation";
import { getMentorAccess } from "@/lib/mentor-access";
import StudyPlanPanel from "../_components/StudyPlanPanel";

export default async function MentorStudyPlanPage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const access = await getMentorAccess(id);

  if (!access.user) redirect("/");
  if (!access.authorized || !access.classroom) notFound();

  return <StudyPlanPanel classroomId={id} />;
}
