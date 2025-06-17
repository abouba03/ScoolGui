// app/classes-virtuelles/[id]/chat/page.tsx
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/utils/auth";
import { getUserEnrollment } from "@/lib/actions/virtual-classroom";
import ChatClient from "./_components/ChatClient";

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/unauthorized");
  const enrollment = await getUserEnrollment();
  if (!enrollment || enrollment.classroomId !== id) {
    redirect("/user/virtual-classrooms");
  }

  return (
    <ChatClient
      userId={user.id}
      userName={user.firstName ?? user.id}
      classroomId={id}
      classroomName={enrollment.VirtualClassroom.name}
    />
  );
}
