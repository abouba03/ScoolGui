// page.tsx (Server Component)
import { getCurrentUser } from "@/lib/utils/auth";
import MentorPageClient from "./_components/MentorPageClient";

export default async function Page() {
  const user = await getCurrentUser(); // doit retourner un objet ou null

  // Passe user en prop
  return <MentorPageClient user={user} />;
}