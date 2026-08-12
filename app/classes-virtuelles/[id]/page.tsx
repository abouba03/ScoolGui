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
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="h-full w-full bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent dark:from-secondary/20 opacity-60" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <header className="mb-6 overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/80 p-4 shadow-[0_20px_45px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/70 sm:p-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-violet-600 text-white shadow-lg shadow-sky-500/20">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Classe virtuelle</p>
                  <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">{enrollment.VirtualClassroom.name}</h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <span className="mr-2 h-2 w-2 rounded-full bg-emerald-500" />
                  Abonnement actif
                </Badge>

                {enrollment.endDate && (
                  <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-200">
                    <Clock className="h-3.5 w-3.5" />
                    {(() => {
                      const daysLeft = Math.ceil((new Date(enrollment.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                      return daysLeft > 0 ? `${daysLeft} jours restants` : 'Expire aujourd\'hui';
                    })()}
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1.5fr,1fr] lg:items-end">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-700 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Bienvenue dans votre espace d’apprentissage
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Bonjour <span className="font-bold text-slate-900 dark:text-white">{user.firstName}</span>, vous êtes prêt à avancer sur votre parcours avec une expérience pensée pour apprendre plus vite, mieux et sans friction.
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button asChild size="lg" className="h-11 rounded-xl bg-gradient-to-r from-sky-600 to-violet-600 text-white shadow-lg shadow-sky-500/20 hover:from-sky-700 hover:to-violet-700">
                    <Link href={`/classes-virtuelles/${classroomId}/courses`} className="inline-flex items-center gap-2">
                      <PlayCircle className="h-4 w-4" />
                      Commencer
                    </Link>
                  </Button>

                  <Button asChild variant="outline" size="lg" className="h-11 rounded-xl border-slate-200 bg-white/80 dark:border-zinc-700 dark:bg-zinc-900">
                    <Link href={`/classes-virtuelles/${classroomId}/mentor`} className="inline-flex items-center gap-2">
                      <Brain className="h-4 w-4" />
                      Mentor IA
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[20px] border border-slate-200/80 bg-white/80 p-2.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    <span>Cours</span>
                    <BookOpen className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-base font-black leading-none text-slate-900 dark:text-white">0</div>
                </div>

                <div className="rounded-[20px] border border-violet-200/80 bg-violet-50/80 p-2.5 shadow-sm dark:border-violet-900 dark:bg-violet-950/30">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-300">
                    <span>Devoirs</span>
                    <FileText className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-base font-black leading-none text-violet-700 dark:text-violet-300">0</div>
                </div>

                <div className="rounded-[20px] border border-amber-200/80 bg-amber-50/80 p-2.5 shadow-sm dark:border-amber-900 dark:bg-amber-950/30">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-300">
                    <span>Défis</span>
                    <Trophy className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-base font-black leading-none text-amber-700 dark:text-amber-300">0</div>
                </div>

                <div className="rounded-[20px] border border-emerald-200/80 bg-emerald-50/80 p-2.5 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/30">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-300">
                    <span>Progression</span>
                    <TrendingUp className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-base font-black leading-none text-emerald-700 dark:text-emerald-300">{enrollment.completionPercent ?? 0}%</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="mb-6 rounded-[26px] border border-slate-200/80 bg-white/80 p-4 shadow-[0_20px_45px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/70 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Progression globale</p>
              <h2 className="mt-1 text-xl font-black text-slate-900 dark:text-white">Votre parcours d’apprentissage</h2>
            </div>
            <div className="text-2xl font-black text-violet-600 dark:text-violet-300">{enrollment.completionPercent ?? 0}%</div>
          </div>
          <div className="mt-4">
            <Progress value={enrollment.completionPercent ?? 0} className="h-3" />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <Link href={`/classes-virtuelles/${classroomId}/courses`} className="group">
            <Card className="h-full overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(15,23,42,0.08)] dark:border-zinc-800/80 dark:bg-zinc-900/85">
              <div className="h-1 bg-gradient-to-r from-sky-500 via-blue-600 to-cyan-500" />
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:bg-sky-950/40 dark:text-sky-300">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">Mes cours</h3>
                      <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">Explorez vos contenus et votre progression.</p>
                    <Badge variant="secondary" className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em]">
                      0 contenus
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href={`/classes-virtuelles/${classroomId}/exercices`} className="group">
            <Card className="h-full overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(15,23,42,0.08)] dark:border-zinc-800/80 dark:bg-zinc-900/85">
              <div className="h-1 bg-gradient-to-r from-violet-500 via-purple-600 to-fuchsia-500" />
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300">
                    <Edit className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">Exercices</h3>
                      <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">Pratique ciblée et progression visible.</p>
                    <Badge variant="secondary" className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em]">
                      0 exercices
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href={`/classes-virtuelles/${classroomId}/assignments`} className="group">
            <Card className="h-full overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(15,23,42,0.08)] dark:border-zinc-800/80 dark:bg-zinc-900/85">
              <div className="h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500" />
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">Devoirs</h3>
                      <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">Suivi des rendus et des échéances.</p>
                    <Badge variant="secondary" className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em]">
                      0 à rendre
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href={`/classes-virtuelles/${classroomId}/challenges`} className="group">
            <Card className="h-full overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(15,23,42,0.08)] dark:border-zinc-800/80 dark:bg-zinc-900/85">
              <div className="h-1 bg-gradient-to-r from-emerald-500 via-green-600 to-lime-500" />
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <Trophy className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">Défis</h3>
                      <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">Gagnez des points et avancez dans votre classement.</p>
                    <Badge variant="secondary" className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em]">
                      Classement
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href={`/classes-virtuelles/${classroomId}/chat`} className="group">
            <Card className="h-full overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(15,23,42,0.08)] dark:border-zinc-800/80 dark:bg-zinc-900/85">
              <div className="h-1 bg-gradient-to-r from-pink-500 via-rose-600 to-red-500" />
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-500/10 text-pink-600 dark:bg-pink-950/40 dark:text-pink-300">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">Chat</h3>
                      <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">Restez en contact avec les échanges de la classe.</p>
                    <Badge variant="secondary" className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em]">
                      Communauté
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href={`/classes-virtuelles/${classroomId}/mentor`} className="group">
            <Card className="h-full overflow-hidden rounded-[22px] border border-indigo-200/80 bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-[0_16px_32px_rgba(79,70,229,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(79,70,229,0.32)] dark:border-indigo-700">
              <div className="h-1 bg-white/70" />
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 text-white">
                    <Brain className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-white">Mentor IA</h3>
                      <ChevronRight className="h-4 w-4 text-white/80 transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-blue-100">Posez vos questions et obtenez de l’aide immédiate.</p>
                    <Badge className="mt-3 border-0 bg-white/15 text-[10px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-white/20">
                      24/7
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Card className="overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-lg dark:border-orange-700">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-white">
                  <Award className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold">Récompenses</h3>
                  <p className="mt-2 text-sm text-orange-100">Collectez des badges et progressiez avec un parcours motivant.</p>
                </div>
              </div>
              <div className="mt-5 flex gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15"><Star className="h-5 w-5" /></div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 opacity-70"><Trophy className="h-5 w-5" /></div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 opacity-70"><Rocket className="h-5 w-5" /></div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-lg dark:border-zinc-800/80 dark:bg-zinc-900">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300">
                  <Rocket className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Votre parcours</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Votre niveau actuel : {enrollment.VirtualClassroom.level ?? '—'}</p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/30">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Inscription validée</span>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-sky-50 p-3 dark:bg-sky-950/30">
                  <div className="h-5 w-5 rounded-full border-2 border-sky-600 dark:border-sky-400" />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Premier module à commencer</span>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-slate-100 p-3 opacity-70 dark:bg-zinc-800/80">
                  <div className="h-5 w-5 rounded-full border-2 border-slate-400 dark:border-slate-500" />
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Certification finale</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}