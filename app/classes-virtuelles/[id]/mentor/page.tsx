import { notFound, redirect } from "next/navigation";
import { getMentorAccess } from "@/lib/mentor-access";
import MentorIntroClient from "./_components/MentorIntroClient";

export default async function MentorPage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const access = await getMentorAccess(id);

  if (!access.user) redirect("/");
  if (!access.authorized || !access.classroom) notFound();
  if (!access.user.clerkId) notFound();

  return (
    <MentorIntroClient
      user={{
        id: access.user.clerkId,
        firstName: access.user.firstName,
        lastName: access.user.lastName,
        email: access.user.email,
      }}
      classroomId={access.classroom.id}
    />
  );
}
