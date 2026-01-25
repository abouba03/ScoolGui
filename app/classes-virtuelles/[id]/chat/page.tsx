// app/classes-virtuelles/[id]/chat/page.tsx
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/utils/auth";
import { getUserEnrollment } from "@/lib/actions/virtual-classroom";
import RedirectPayment from "../_components/redirect-payement";
import { getActualStatus } from "@/lib/utils/enrollment-status";
import ChatModal from "./_components/ChatModal";
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import prisma from '@/lib/prisma';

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
  
  // Récupérer un aperçu des 3 derniers messages pour l'aperçu (SSR)
  let recentMessages: {
    id: string;
    content: string;
    sentAt: Date;
    senderId: string;
    User: { id: string; firstName: string | null; lastName: string | null; image: string | null } | null;
  }[] = [];
  try {
    recentMessages = await prisma.virtualChatMessage.findMany({
      where: { classroomId: id },
      orderBy: { sentAt: 'desc' },
      take: 5,
      select: {
        id: true,
        content: true,
        sentAt: true,
        senderId: true,
        User: { select: { id: true, firstName: true, lastName: true, image: true } }
      }
    });
  } catch (error) {
    console.error('Failed to fetch recent messages:', error);
    // recentMessages restera un tableau vide si la DB est inaccessible
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/6 dark:from-primary/20 dark:via-secondary/20 dark:to-background/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <main className="lg:col-span-8">
            <Card className="p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">{enrollment.VirtualClassroom.name}</h1>
                  <p className="mt-2 text-sm text-muted-foreground max-w-2xl">Espace de discussion dédié à la classe — pose des questions, partage des ressources et collabore en temps réel avec tes camarades et ton professeur.</p>

                  <div className="mt-3 flex items-center gap-3">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">Niveau: {enrollment.VirtualClassroom.level ?? '—'}</span>
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-sm font-medium">Statut: {actualStatus}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <ChatModal
                    userId={user.id}
                    userName={userName}
                    classroomId={enrollment.VirtualClassroom.id}
                    classroomName={enrollment.VirtualClassroom.name}
                    triggerLabel="Rejoindre le chat"
                    triggerClassName="inline-flex items-center px-4 py-2 rounded-md shadow-sm"
                  />
                  <Button variant="ghost" disabled className="hidden sm:inline-flex">Voir la classe</Button>
                </div>
              </div>
            </Card>

            <div className="mt-6 space-y-6">
              <Card className="p-6">
                <h2 className="text-lg font-semibold">Aperçu rapide</h2>
                <p className="mt-2 text-sm text-muted-foreground">Actions rapides pour bien démarrer dans la discussion :</p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-primary/10 bg-primary/5">
                    <div className="text-sm font-semibold">Poser une question</div>
                    <div className="text-xs text-muted-foreground mt-2">Explique le point précis pour obtenir une réponse claire et rapide.</div>
                  </div>

                  <div className="p-4 rounded-xl border border-primary/10 bg-secondary/5">
                    <div className="text-sm font-semibold">Partager une ressource</div>
                    <div className="text-xs text-muted-foreground mt-2">Ajoute un lien, une image ou un extrait d'exercice pour contextualiser ta demande.</div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                    <div className="text-xs text-muted-foreground">Participants</div>
                    <div className="text-lg font-bold mt-1">{enrollment?.VirtualClassroom ? 'Étudiants' : '—'}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                    <div className="text-xs text-muted-foreground">Dernière activité</div>
                    <div className="text-lg font-bold mt-1">En direct</div>
                  </div>
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                    <div className="text-xs text-muted-foreground">Accès</div>
                    <div className="text-lg font-bold mt-1">{enrollment ? 'Membres' : '—'}</div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-semibold">Règles du chat</h3>
                <ul className="mt-3 list-disc ml-5 text-sm text-muted-foreground space-y-2">
                  <li>Reste courtois et respectueux envers les autres.</li>
                  <li>Partage uniquement des ressources pertinentes et sûres.</li>
                  <li>Ne publie pas d'informations personnelles sensibles.</li>
                </ul>
              </Card>
            </div>
          </main>

          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 space-y-4">
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Discussion en direct</div>
                    <div className="text-sm font-semibold">Rejoindre la conversation</div>
                  </div>
                  <div>
                </div>
                </div>

                <p className="mt-3 text-sm text-muted-foreground">Pose une question rapide ou partage un fichier — tout le monde dans la classe peut répondre.</p>

                <div className="mt-4 border-t border-primary/10 pt-3">
                  {recentMessages.length === 0 ? (
                    <div className="text-xs text-muted-foreground">Aucun message récent</div>
                  ) : (
                    recentMessages.map((m) => {
                      const name = m.User ? `${m.User.firstName || ''} ${m.User.lastName || ''}`.trim() : 'Anonyme';
                      const initials = name.split(' ').map(s => s?.[0]).join('').slice(0,2).toUpperCase() || 'U';
                      const time = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date(m.sentAt));
                      return (
                        <div key={m.id} className="mt-3 flex items-start gap-3">
                          <div className="h-9 w-9 rounded-full bg-primary/50 flex items-center justify-center text-white text-sm">{initials}</div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div className="text-sm font-medium">{name}</div>
                              <div className="text-xs text-muted-foreground">{time}</div>
                            </div>
                            <div className="text-xs text-muted-foreground truncate">{m.content}</div>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </Card>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
