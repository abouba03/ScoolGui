import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { 
  User, 
  Mail, 
  MapPin, 
  School, 
  Calendar, 
  Trophy, 
  Target, 
  BookOpen, 
  FileText,
  Brain,
  GraduationCap,
  Shield,
  Star,
  TrendingUp,
  Award,
  Clock,
  CheckCircle,
  Activity,
  Users,
  Zap,
  MessageSquare,
  Download
} from "lucide-react";

interface ProfilePageProps {
  params: {
    userId: string;
  };
}

const ProfilePage = async ({ params }: ProfilePageProps) => {
  const user = await prisma.user.findUnique({
    where: { id: params.userId },
    include: {
      userScores: true,
      quizResults: {
        include: { quiz: true },
        orderBy: { updatedAt: "desc" },
        take: 5,
      },
      evaluations: {
        include: {
          evaluation: true,
        },
        orderBy: { completedAt: "desc" },
        take: 5,
      },
      VirtualClassroomEnrollment: {
        include: {
          VirtualClassroom: true,
        },
      },
      ChallengeAttempt: {
        include: {
          challenge: true,
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      },
      AssignmentSubmission: {
        include: {
          Assignment: true,
        },
        orderBy: { submittedAt: "desc" },
        take: 5,
      },
      VirtualChatMessage: {
        orderBy: { sentAt: "desc" },
        take: 5,
      },
    },
  });

  if (!user) return notFound();

  const totalQuizzes = user.quizResults.length;
  const totalExams = user.evaluations.length;
  const totalPoints = user.userScores.reduce((sum, score) => sum + score.points, 0);
  const totalChallenges = user.ChallengeAttempt.length;
  const totalAssignments = user.AssignmentSubmission.length;

  const totalScores = [
    ...user.quizResults.map((q) => q.score),
    ...user.evaluations.map((e) => e.score ?? 0),
  ];

  const averageScore = totalScores.length > 0
    ? (totalScores.reduce((acc, score) => acc + score, 0) / totalScores.length).toFixed(1)
    : "0";

  const bestScore = totalScores.length > 0
    ? Math.max(...totalScores).toFixed(1)
    : "0";

  const getRoleBadge = (role: string | null) => {
    switch (role) {
      case 'ADMIN':
        return (
          <Badge className="bg-red-500 text-white border-0 px-3 py-1">
            <Shield className="h-3 w-3 mr-1" />
            Admin
          </Badge>
        );
      case 'TEACHER':
        return (
          <Badge className="bg-blue-500 text-white border-0 px-3 py-1">
            <GraduationCap className="h-3 w-3 mr-1" />
            Professeur
          </Badge>
        );
      case 'STUDENT':
        return (
          <Badge className="bg-green-500 text-white border-0 px-3 py-1">
            <BookOpen className="h-3 w-3 mr-1" />
            Étudiant
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="px-3 py-1">
            <User className="h-3 w-3 mr-1" />
            Utilisateur
          </Badge>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header moderne et compact */}
        <Card className="mb-8 border shadow-sm bg-white">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <Avatar className="h-24 w-24 border-4 border-gray-100 shadow-lg">
                <AvatarImage src={user.image || undefined} className="object-cover" />
                <AvatarFallback className="bg-slate-600 text-white text-2xl font-bold">
                  {`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}` || 'U'}
                </AvatarFallback>
              </Avatar>
              
              <div className="text-center md:text-left flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Utilisateur'}
                </h1>
                <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start mb-4">
                  {getRoleBadge(user.role)}
                  {user.VirtualClassroomEnrollment?.VirtualClassroom && (
                    <Badge variant="outline" className="text-blue-600 border-blue-200">
                      <Users className="h-3 w-3 mr-1" />
                      {user.VirtualClassroomEnrollment.VirtualClassroom.name}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>Membre depuis {format(new Date(user.createAt), "MMMM yyyy", { locale: fr })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    <span>{totalPoints.toLocaleString()} points</span>
                  </div>
                </div>
              </div>

              {/* Stats rapides */}
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-blue-50 rounded-lg p-3">
                  <div className="text-xl font-bold text-blue-600">{averageScore}</div>
                  <div className="text-xs text-blue-600">Moyenne Examen</div>
                </div>
                <div className="bg-green-50 rounded-lg p-3">
                  <div className="text-xl font-bold text-green-600">{totalQuizzes + totalExams}</div>
                  <div className="text-xs text-green-600">Tests</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats cards compactes */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Target className="h-5 w-5 text-blue-600" />
              </div>
              <div className="text-xl font-bold text-blue-600">{averageScore}%</div>
              <div className="text-sm text-gray-600">Moyenne</div>
              <div className="text-xs text-gray-500">{totalScores.length} tests</div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Trophy className="h-5 w-5 text-green-600" />
              </div>
              <div className="text-xl font-bold text-green-600">{bestScore}%</div>
              <div className="text-sm text-gray-600">Meilleur</div>
              <div className="text-xs text-gray-500">Record</div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Brain className="h-5 w-5 text-purple-600" />
              </div>
              <div className="text-xl font-bold text-purple-600">{totalQuizzes}</div>
              <div className="text-sm text-gray-600">Quiz</div>
              <div className="text-xs text-gray-500">Complétés</div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <FileText className="h-5 w-5 text-orange-600" />
              </div>
              <div className="text-xl font-bold text-orange-600">{totalExams}</div>
              <div className="text-sm text-gray-600">Examens</div>
              <div className="text-xs text-gray-500">Passés</div>
            </CardContent>
          </Card>
        </div>

        {/* Onglets professionnels */}
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white shadow-sm border p-1 rounded-lg">
            <TabsTrigger value="profile" className="rounded-md data-[state=active]:bg-blue-500 data-[state=active]:text-white">
              <User className="h-4 w-4 mr-2" />
              Profil
            </TabsTrigger>
            <TabsTrigger value="performance" className="rounded-md data-[state=active]:bg-green-500 data-[state=active]:text-white">
              <TrendingUp className="h-4 w-4 mr-2" />
              Performance
            </TabsTrigger>
            <TabsTrigger value="activity" className="rounded-md data-[state=active]:bg-purple-500 data-[state=active]:text-white">
              <Activity className="h-4 w-4 mr-2" />
              Activité
            </TabsTrigger>
            <TabsTrigger value="classroom" className="rounded-md data-[state=active]:bg-orange-500 data-[state=active]:text-white">
              <Users className="h-4 w-4 mr-2" />
              Classe
            </TabsTrigger>
          </TabsList>

          {/* Onglet Profil */}
          <TabsContent value="profile">
            <Card className="border shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-blue-600" />
                  Informations personnelles
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {user.email && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <Mail className="h-5 w-5 text-blue-600" />
                      <div>
                        <div className="text-xs font-medium text-gray-500 uppercase">Email</div>
                        <div className="font-medium text-gray-900">{user.email}</div>
                      </div>
                    </div>
                  )}
                  
                  {user.city && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <MapPin className="h-5 w-5 text-green-600" />
                      <div>
                        <div className="text-xs font-medium text-gray-500 uppercase">Ville</div>
                        <div className="font-medium text-gray-900">{user.city}</div>
                      </div>
                    </div>
                  )}

                  {user.school && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <School className="h-5 w-5 text-purple-600" />
                      <div>
                        <div className="text-xs font-medium text-gray-500 uppercase">École</div>
                        <div className="font-medium text-gray-900">{user.school}</div>
                      </div>
                    </div>
                  )}

                  {user.academicLevel && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <GraduationCap className="h-5 w-5 text-indigo-600" />
                      <div>
                        <div className="text-xs font-medium text-gray-500 uppercase">Niveau</div>
                        <div className="font-medium text-gray-900">{user.academicLevel}</div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Performance */}
          <TabsContent value="performance">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Quiz */}
              <Card className="border shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Brain className="h-5 w-5 text-purple-600" />
                    Quiz récents ({totalQuizzes})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {user.quizResults.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Brain className="h-8 w-8 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm">Aucun quiz réalisé</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {user.quizResults.map((result, index) => (
                        <div key={result.id} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-100">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 text-sm">
                              {result.quiz?.title || "Quiz inconnu"}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {format(new Date(result.updatedAt), "dd MMM yyyy", { locale: fr })}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-purple-600">
                              {Math.round((result.score / result.maxScore) * 100)}%
                            </div>
                            <div className="text-xs text-gray-500">
                              {result.score}/{result.maxScore}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Examens */}
              <Card className="border shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <FileText className="h-5 w-5 text-green-600" />
                    Examens récents ({totalExams})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {user.evaluations.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="h-8 w-8 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm">Aucun examen passé</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {user.evaluations.map((evalItem, index) => (
                        <div key={evalItem.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 text-sm">
                              {evalItem.evaluation.nom}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {evalItem.status}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                {evalItem.completedAt
                                  ? format(new Date(evalItem.completedAt), "dd MMM yyyy", { locale: fr })
                                  : "En cours"}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-green-600">
                              {evalItem.score ?? "N/A"}/20
                            </div>
                            {evalItem.score && (
                              <div className="text-xs text-gray-500">
                                {Math.round((evalItem.score / 20) * 100)}%
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Onglet Activité */}
          <TabsContent value="activity">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Défis */}
              <Card className="border shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Zap className="h-5 w-5 text-orange-600" />
                    Défis récents
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {user.ChallengeAttempt.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Zap className="h-8 w-8 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm">Aucun défi tenté</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {user.ChallengeAttempt.map((attempt) => (
                        <div key={attempt.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 text-sm">
                              {attempt.challenge.title}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {format(new Date(attempt.createdAt), "dd MMM yyyy", { locale: fr })}
                            </p>
                          </div>
                          <Badge className="bg-orange-500 text-white">
                            {attempt.points} pts
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Devoirs */}
              <Card className="border shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <FileText className="h-5 w-5 text-blue-600" />
                    Devoirs récents
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {user.AssignmentSubmission.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="h-8 w-8 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm">Aucun devoir soumis</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {user.AssignmentSubmission.map((submission) => (
                        <div key={submission.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 text-sm">
                              {submission.Assignment.title}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {format(new Date(submission.submittedAt), "dd MMM yyyy", { locale: fr })}
                            </p>
                          </div>
                          {submission.grade && (
                            <Badge 
                              className={submission.grade >= 50 ? "bg-green-500 text-white" : "bg-red-500 text-white"}
                            >
                              {submission.grade}%
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Onglet Classe */}
          <TabsContent value="classroom">
            <Card className="border shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-orange-600" />
                  Informations de classe
                </CardTitle>
              </CardHeader>
              <CardContent>
                {user.VirtualClassroomEnrollment?.VirtualClassroom ? (
                  <div className="space-y-6">
                    {/* Informations principales de la classe */}
                    <div className="p-6 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-200">
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-orange-500 rounded-xl shadow-lg flex-shrink-0">
                          <GraduationCap className="h-8 w-8 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold text-orange-900 mb-2">
                            {user.VirtualClassroomEnrollment.VirtualClassroom.name}
                          </h3>
                          <p className="text-orange-700 text-base leading-relaxed mb-4">
                            {user.VirtualClassroomEnrollment.VirtualClassroom.description}
                          </p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-3 p-3 bg-white/80 rounded-lg border border-orange-100">
                              <div className="p-2 bg-orange-100 rounded-lg">
                                <Target className="h-5 w-5 text-orange-600" />
                              </div>
                              <div>
                                <span className="text-sm font-medium text-orange-800">Niveau</span>
                                <p className="text-orange-700 font-semibold">
                                  {user.VirtualClassroomEnrollment.VirtualClassroom.level}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 p-3 bg-white/80 rounded-lg border border-orange-100">
                              <div className="p-2 bg-orange-100 rounded-lg">
                                <Calendar className="h-5 w-5 text-orange-600" />
                              </div>
                              <div>
                                <span className="text-sm font-medium text-orange-800">Inscrit le</span>
                                <p className="text-orange-700 font-semibold">
                                  {format(new Date(user.VirtualClassroomEnrollment.enrollmentDate), "dd MMMM yyyy", { locale: fr })}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Statistiques de la classe */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-500 rounded-lg">
                            <BookOpen className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-blue-600">{totalQuizzes + totalExams}</p>
                            <p className="text-sm text-blue-700">Tests passés</p>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-500 rounded-lg">
                            <Award className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-green-600">{totalChallenges}</p>
                            <p className="text-sm text-green-700">Défis relevés</p>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-500 rounded-lg">
                            <FileText className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-purple-600">{totalAssignments}</p>
                            <p className="text-sm text-purple-700">Devoirs rendus</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Performance dans la classe */}
                    <div className="p-6 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl border border-indigo-200">
                      <h4 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Performance dans cette classe
                      </h4>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className="text-3xl font-bold text-indigo-600 mb-1">{averageScore}%</div>
                          <div className="text-sm text-indigo-700">Moyenne générale</div>
                        </div>
                        
                        <div className="text-center">
                          <div className="text-3xl font-bold text-blue-600 mb-1">{bestScore}%</div>
                          <div className="text-sm text-blue-700">Meilleur score</div>
                        </div>
                        
                        <div className="text-center">
                          <div className="text-3xl font-bold text-teal-600 mb-1">{totalPoints.toLocaleString()}</div>
                          <div className="text-sm text-teal-700">Points gagnés</div>
                        </div>
                        
                        <div className="text-center">
                          <div className="text-3xl font-bold text-emerald-600 mb-1">
                            {user.VirtualChatMessage.length}
                          </div>
                          <div className="text-sm text-emerald-700">Messages chat</div>
                        </div>
                      </div>
                    </div>

                    {/* Statut d'abonnement */}
                    <div className="p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-lg border border-gray-200">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-gray-600" />
                        Statut d'abonnement
                      </h4>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                          <span className="text-gray-700">Accès complet à la classe</span>
                        </div>
                        <Badge className="bg-green-100 text-green-800 border-green-200">
                          Membre actif
                        </Badge>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="h-10 w-10 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Aucune classe assignée
                    </h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                      Cet utilisateur n'est actuellement inscrit à aucune classe virtuelle. 
                      Il pourra rejoindre une classe pour accéder aux cours et participer aux activités.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ProfilePage;
