import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getMentorAccess } from "@/lib/mentor-access";
import MentorWorkspace from "../../_components/MentorWorkspace";

export default async function MentorDiscussionPage({
  params,
}: {
  params: { id: string; conversationId: string };
}) {
  const { id, conversationId } = await params;
  const access = await getMentorAccess(id);

  if (!access.user) redirect("/");
  if (!access.authorized || !access.classroom || !access.user.clerkId) notFound();

  const conversation = await prisma.chatConversation.findFirst({
    where: {
      id: conversationId,
      clerkId: access.user.clerkId,
      virtualClassroomId: id,
    },
    select: { id: true },
  });
  if (!conversation) notFound();

  return (
    <div className="mx-auto flex h-[calc(100dvh-12rem-env(safe-area-inset-bottom))] w-full max-w-6xl min-h-0 flex-col px-3 py-2 sm:px-6 sm:py-3 md:h-[calc(100dvh-7.5rem)]">
      <div className="min-h-0 flex-1">
        <MentorWorkspace
          classroomId={access.classroom.id}
          classroomName={access.classroom.name}
          firstName={access.user.firstName}
          initialConversationId={conversation.id}
          dedicated
        />
      </div>
    </div>
  );
}
