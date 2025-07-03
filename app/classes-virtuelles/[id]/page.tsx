import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  GraduationCap,
  Mail,
  Calendar,
  Edit,
  Lock,
  AlertTriangle
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getActualStatus } from "@/lib/utils/enrollment-status";

interface PageProps {
  params: {
    id: string;
    studentId: string;
  };
}

export default async function StudentProfilePage({ params }: PageProps) {
  const { id: classroomId, studentId } = params;

  const user = await getCurrentUser();
  if (!user) return null;

  // Vérification d'abonnement à la classe virtuelle
  const enrollment = await prisma.virtualClassroomEnrollment.findFirst({
    where: {
      studentId: user.id,
      classroomId,
    },
    include: {
      VirtualClassroom: true,
    },
  });

  // ✅ NOUVELLE LOGIQUE : Vérification du statut actif
  if (!enrollment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10">
        <div className="bg-white/80 dark:bg-zinc-900/80 rounded-2xl shadow-xl p-8 max-w-lg text-center ring-1 ring-primary/10 dark:ring-secondary/20">
          <Lock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4 text-primary dark:text-white">Accès refusé</h2>
          <p className="text-muted-foreground mb-6">
            Vous n'êtes pas inscrit à cette classe virtuelle.<br />
            Veuillez souscrire à un abonnement pour accéder à cette page.
          </p>
          <Button asChild>
            <Link href="/scoolgui/accueil">
              Retour à l'accueil
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  // Vérifier le statut réel de l'abonnement
  const actualStatus = getActualStatus(enrollment);
  
  if (actualStatus !== "ACTIVE") {
    const statusMessages = {
      "EXPIRED": "Votre abonnement a expiré",
      "PAUSE": "Votre abonnement est en pause", 
      "NOT": "Vous n'avez pas d'abonnement actif"
    };

    const statusIcons = {
      "EXPIRED": <AlertTriangle className="h-16 w-16 text-red-400 mx-auto mb-4" />,
      "PAUSE": <Clock className="h-16 w-16 text-amber-400 mx-auto mb-4" />,
      "NOT": <Lock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
    };

    const daysLeft = enrollment.endDate 
      ? Math.ceil((new Date(enrollment.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
      : null;

    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10">
        <div className="bg-white/80 dark:bg-zinc-900/80 rounded-2xl shadow-xl p-8 max-w-lg text-center ring-1 ring-primary/10 dark:ring-secondary/20">
          {statusIcons[actualStatus as keyof typeof statusIcons]}
          
          <h2 className="text-2xl font-bold mb-4 text-primary dark:text-white">
            {statusMessages[actualStatus as keyof typeof statusMessages]}
          </h2>
          
          <div className="mb-6 space-y-2">
            <p className="text-muted-foreground">
              Classe : <span className="font-semibold">{enrollment.VirtualClassroom.name}</span>
            </p>
            
            {actualStatus === "EXPIRED" && enrollment.endDate && (
              <p className="text-red-600 text-sm">
                Expiré le {new Date(enrollment.endDate).toLocaleDateString('fr-FR')}
                {daysLeft !== null && (
                  <span className="block">il y a {Math.abs(daysLeft)} jour(s)</span>
                )}
              </p>
            )}
            
            {actualStatus === "PAUSE" && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-4">
                <p className="text-amber-800 text-sm">
                  Votre abonnement est temporairement suspendu. Contactez l'administrateur pour le réactiver.
                </p>
              </div>
            )}
            
            {actualStatus === "NOT" && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
                <p className="text-blue-800 text-sm">
                  Souscrivez à un abonnement pour accéder aux contenus de cette classe.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {actualStatus === "EXPIRED" && (
              <Button asChild className="w-full">
                <Link href="/payment/renewal">
                  Renouveler l'abonnement
                </Link>
              </Button>
            )}
            
            {actualStatus === "NOT" && (
              <Button asChild className="w-full">
                <Link href="/payment/subscribe">
                  Souscrire un abonnement
                </Link>
              </Button>
            )}
            
            <Button variant="outline" asChild className="w-full">
              <Link href="/scoolgui/accueil">
                Retour à l'accueil
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Status Badge pour les utilisateurs actifs */}
      <div className="mb-4 flex items-center justify-between">
        <Badge className="bg-green-100 text-green-800 border-green-200">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
          Abonnement Actif
        </Badge>
        
        {enrollment.endDate && (
          <div className="text-sm text-gray-600">
            <Clock className="h-4 w-4 inline mr-1" />
            {(() => {
              const daysLeft = Math.ceil((new Date(enrollment.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
              return daysLeft > 0 ? `${daysLeft} jours restants` : 'Expire aujourd\'hui';
            })()}
          </div>
        )}
      </div>

      <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/students`}>
        <Button variant="outline" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
      </Link>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Profil Étudiant</h1>
            <p className="text-muted-foreground">
              Détails et progression de l'étudiant dans la classe « {enrollment.VirtualClassroom.name} »
            </p>
          </div>
        </div>
        <Button>
          <Edit className="h-4 w-4 mr-2" />
          Modifier
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations Personnelles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6 mb-6">
                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-2xl font-bold">
                    {`${(user.firstName ?? "")[0] ?? ""}${(user.lastName ?? "")[0] ?? ""}`.toUpperCase()}
                  </span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">{`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()}</h2>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span>{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>Inscrit</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                        <BookOpen className="h-6 w-6 text-primary" />
                      </div>
                      <span className="text-2xl font-bold">0</span>
                      <span className="text-sm text-muted-foreground">Cours Suivis</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <span className="text-2xl font-bold">0</span>
                      <span className="text-sm text-muted-foreground">Devoirs Rendus</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                        <GraduationCap className="h-6 w-6 text-primary" />
                      </div>
                      <span className="text-2xl font-bold">{enrollment.completionPercent ?? 0}%</span>
                      <span className="text-sm text-muted-foreground">Moyenne Générale</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Progression des Cours</CardTitle>
              <CardDescription>Avancement dans les différents cours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Progression Globale</span>
                    <span className="text-sm font-medium">{enrollment.completionPercent ?? 0}%</span>
                  </div>
                  <Progress value={enrollment.completionPercent ?? 0} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Classe Virtuelle</CardTitle>
              <CardDescription>Niveau et informations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-muted/30 rounded-lg">
                  <h3 className="font-medium mb-1">{enrollment.VirtualClassroom.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Date d'inscription: {new Date(enrollment.enrollmentDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                    <GraduationCap className="h-4 w-4" />
                    <span>Niveau : {enrollment.VirtualClassroom.level}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}