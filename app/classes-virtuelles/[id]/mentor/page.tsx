// Mentor IA landing page (Server Component)
import { getCurrentUser } from "@/lib/utils/auth";
import MentorIntroClient from "./_components/MentorIntroClient";

export default async function MentorPage({ params }: { params: { id: string } }) {
  // await params to avoid sync-dynamic-apis warnings in some runtimes
  const { id } = (await Promise.resolve(params)) as { id: string };
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/6 dark:from-primary/20 dark:via-secondary/20 dark:to-background/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <MentorIntroClient
          user={user ? { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email } : null}
          classroomId={id}
        />
      </div>
    </div>
  )
}