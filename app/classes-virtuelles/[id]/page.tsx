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
  AlertTriangle,
  Sparkles,
  Trophy,
  MessageSquare,
  Target,
  Zap,
  Star,
  TrendingUp,
  Award,
  Users,
  Brain,
  Rocket,
  CheckCircle2,
  PlayCircle,
  ChevronRight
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-zinc-950 dark:via-blue-950/20 dark:to-purple-950/20">
      {/* Hero Section avec animation */}
      <div className="relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300/20 dark:bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
        </div>

        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-12 sm:pb-16">
          {/* Header avec badge et temps restant */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 shadow-lg hover:shadow-xl transition-shadow px-4 py-2">
              <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
              Abonnement Actif
            </Badge>
            
            {enrollment.endDate && (
              <div className="flex items-center gap-2 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm px-4 py-2 rounded-full shadow-md">
                <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {(() => {
                    const daysLeft = Math.ceil((new Date(enrollment.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    return daysLeft > 0 ? `${daysLeft} jours restants` : 'Expire aujourd\'hui';
                  })()}
                </span>
              </div>
            )}
          </div>

          {/* Hero Content */}
          <div className="text-center space-y-6 mb-12">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 px-4 py-2 rounded-full mb-4">
              <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
                Bienvenue dans votre espace d'apprentissage
              </span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent leading-tight">
              {enrollment.VirtualClassroom.name}
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Bienvenue <span className="font-semibold text-blue-600 dark:text-blue-400">{user.firstName}</span> ! 
              <br className="hidden sm:block" />
              Prêt à explorer, apprendre et réussir avec <span className="font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">ScoolGui</span> ?
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button 
                asChild 
                size="lg" 
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all w-full sm:w-auto group"
              >
                <Link href={`/classes-virtuelles/${classroomId}/courses`}>
                  <PlayCircle className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
                  Commencer à apprendre
                  <ChevronRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              
              <Button 
                asChild 
                variant="outline" 
                size="lg"
                className="border-2 hover:bg-white/50 dark:hover:bg-zinc-900/50 w-full sm:w-auto"
              >
                <Link href={`/classes-virtuelles/${classroomId}/mentor`}>
                  <Brain className="h-5 w-5 mr-2" />
                  Parler au Mentor IA
                </Link>
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            <Card className="border-0 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all hover:scale-105 group">
              <CardContent className="pt-6 pb-6">
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <BookOpen className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">0</div>
                    <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">Cours Suivis</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all hover:scale-105 group">
              <CardContent className="pt-6 pb-6">
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <FileText className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">0</div>
                    <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">Devoirs Rendus</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all hover:scale-105 group">
              <CardContent className="pt-6 pb-6">
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Trophy className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">0</div>
                    <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">Défis Réussis</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all hover:scale-105 group">
              <CardContent className="pt-6 pb-6">
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <TrendingUp className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{enrollment.completionPercent ?? 0}%</div>
                    <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">Progression</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Progression Section */}
        <Card className="mb-8 border-0 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                  <Target className="h-6 w-6" />
                  Votre Progression
                </h2>
                <p className="text-blue-100">Continuez comme ça, vous êtes sur la bonne voie !</p>
              </div>
              <div className="text-4xl font-bold">
                {enrollment.completionPercent ?? 0}%
              </div>
            </div>
          </div>
          <CardContent className="p-6">
            <Progress 
              value={enrollment.completionPercent ?? 0} 
              className="h-4 mb-4" 
            />
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Début du parcours</span>
              <span className="font-medium text-purple-600 dark:text-purple-400">Objectif: 100%</span>
            </div>
          </CardContent>
        </Card>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Mes Cours */}
          <Link href={`/classes-virtuelles/${classroomId}/courses`}>
            <Card className="border-0 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer h-full group">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform flex-shrink-0">
                    <BookOpen className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                      Mes Cours
                      <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      Explorez vos cours vidéo et supports pédagogiques
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      0 cours disponibles
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Exercices */}
          <Link href={`/classes-virtuelles/${classroomId}/exercices`}>
            <Card className="border-0 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer h-full group">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform flex-shrink-0">
                    <Edit className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                      Exercices
                      <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      Pratiquez avec des exercices interactifs
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      0 exercices complétés
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Devoirs */}
          <Link href={`/classes-virtuelles/${classroomId}/assignments`}>
            <Card className="border-0 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer h-full group">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform flex-shrink-0">
                    <FileText className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                      Mes Devoirs
                      <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      Consultez et soumettez vos devoirs
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      0 devoirs en attente
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Défis */}
          <Link href={`/classes-virtuelles/${classroomId}/challenges`}>
            <Card className="border-0 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer h-full group">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform flex-shrink-0">
                    <Trophy className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                      Défis et Classement
                      <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      Relevez des défis et comparez vos scores
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      0 défis actifs
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Chat */}
          <Link href={`/classes-virtuelles/${classroomId}/chat`}>
            <Card className="border-0 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer h-full group">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform flex-shrink-0">
                    <MessageSquare className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                      Chat de Classe
                      <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      Échangez avec vos camarades
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      <Users className="h-3 w-3 mr-1 inline" />
                      Communauté active
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Mentor IA */}
          <Link href={`/classes-virtuelles/${classroomId}/mentor`}>
            <Card className="border-0 bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer h-full group text-white">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-md group-hover:scale-110 transition-transform flex-shrink-0">
                    <Brain className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                      Mentor IA
                      <Sparkles className="h-4 w-4 animate-pulse" />
                      <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </h3>
                    <p className="text-sm text-blue-100 mb-3">
                      Posez vos questions à notre assistant intelligent
                    </p>
                    <Badge className="bg-white/20 text-white hover:bg-white/30 text-xs border-0">
                      <Zap className="h-3 w-3 mr-1 inline" />
                      Disponible 24/7
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Bottom Section - Motivational Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Achievements */}
          <Card className="border-0 bg-gradient-to-br from-yellow-400 to-orange-500 shadow-xl text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-md">
                  <Award className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Vos Accomplissements</h3>
                  <p className="text-orange-100 text-sm">
                    Collectionnez des badges en progressant dans vos cours
                  </p>
                </div>
              </div>
              <div className="flex gap-3 flex-wrap">
                <div className="w-12 h-12 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Star className="h-6 w-6 text-white" />
                </div>
                <div className="w-12 h-12 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center opacity-50">
                  <Trophy className="h-6 w-6 text-white" />
                </div>
                <div className="w-12 h-12 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center opacity-50">
                  <Rocket className="h-6 w-6 text-white" />
                </div>
                <div className="w-12 h-12 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center opacity-50">
                  <Target className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Learning Path */}
          <Card className="border-0 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-md">
                  <Rocket className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Votre Parcours</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Progression dans {enrollment.VirtualClassroom.level}
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Inscription validée</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="h-5 w-5 rounded-full border-2 border-blue-600 dark:border-blue-400 flex-shrink-0"></div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Premier cours à commencer</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg opacity-50">
                  <div className="h-5 w-5 rounded-full border-2 border-gray-400 dark:border-gray-600 flex-shrink-0"></div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-500">Certification finale</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}