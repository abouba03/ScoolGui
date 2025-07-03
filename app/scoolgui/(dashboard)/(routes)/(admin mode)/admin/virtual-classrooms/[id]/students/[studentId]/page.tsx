import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { 
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  GraduationCap,
  Mail,
  Calendar,
  Award,
  TrendingUp,
  Target,
  Activity,
  CheckCircle,
  XCircle,
  AlertCircle,
  PlayCircle,
  MessageSquare,
  Download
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

  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

  // Récupérer les informations de l'étudiant
  const student = await prisma.user.findUnique({
    where: { id: studentId },
  });

  // Récupérer l'inscription
  const enrollment = await prisma.virtualClassroomEnrollment.findFirst({
    where: {
      studentId,
      classroomId,
    },
    include: {
      VirtualClassroom: true,
    },
  });

  // Récupérer les devoirs et soumissions
  const assignments = await prisma.assignment.findMany({
    where: { classroomId },
    include: {
      AssignmentSubmission: {
        where: { studentId },
      },
    },
    orderBy: { dueDate: 'desc' },
  });

  // Récupérer les cours et progression
  const courses = await prisma.virtualCourse.findMany({
    where: { classroomId },
    include: {
      chapters: {
        orderBy: { position: 'asc' },
      },
      CourseProgress: {
        where: { userId: studentId },
      },
    },
    orderBy: { order: 'asc' },
  });

  // Récupérer les messages du chat
  const chatMessages = await prisma.virtualChatMessage.findMany({
    where: {
      classroomId,
      senderId: studentId,
    },
    orderBy: { sentAt: 'desc' },
    take: 10,
  });

  if (!student || !enrollment) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/students`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux Étudiants
            </Button>
          </Link>
        </div>

        <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg border border-dashed">
          <h3 className="text-xl font-medium mb-2">Étudiant Non Trouvé</h3>
          <p className="text-muted-foreground mb-4">Aucune inscription trouvée pour cet étudiant dans cette classe.</p>
        </div>
      </div>
    );
  }

  // Calculs des statistiques
  const actualStatus = getActualStatus(enrollment);
  const submittedAssignments = assignments.filter(a => a.AssignmentSubmission.length > 0);
  const gradedAssignments = submittedAssignments.filter(a => a.AssignmentSubmission[0]?.grade !== null);
  const averageGrade = gradedAssignments.length > 0 
    ? gradedAssignments.reduce((sum, a) => sum + (a.AssignmentSubmission[0]?.grade || 0), 0) / gradedAssignments.length
    : 0;

  // Calcul progression des cours (amélioré)
  const courseProgressData = courses.map(course => {
    const progress = course.CourseProgress[0];
    let completedChapters = 0;
    
    if (progress?.progress) {
      try {
        const progressObj = typeof progress.progress === 'string' 
          ? JSON.parse(progress.progress) 
          : progress.progress;
        completedChapters = course.chapters.filter(ch => progressObj[ch.id]).length;
      } catch (e) {
        completedChapters = 0;
      }
    }
    
    return {
      ...course,
      completedChapters,
      totalChapters: course.chapters.length,
      progressPercent: course.chapters.length > 0 
        ? Math.round((completedChapters / course.chapters.length) * 100) 
        : 0,
      lastAccess: progress?.lastAccess,
    };
  });

  // ✅ CALCUL CORRECT : Pondéré par le nombre de chapitres
  const totalChapters = courseProgressData.reduce((sum, course) => sum + course.totalChapters, 0);
  const totalCompletedChapters = courseProgressData.reduce((sum, course) => sum + course.completedChapters, 0);
  const overallProgress = totalChapters > 0 
    ? Math.round((totalCompletedChapters / totalChapters) * 100)
    : 0;

  const daysLeft = enrollment.endDate 
    ? Math.ceil((new Date(enrollment.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="p-6 mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}`}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux Étudiants
          </Button>
        </Link>
      </div>

      {/* Student Header Card */}
      <Card className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-6">
              <Avatar className="h-24 w-24 border-4 border-white shadow-lg">
                <AvatarImage src={student.image || undefined} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-2xl font-bold">
                  {`${student.firstName?.[0] || ''}${student.lastName?.[0] || ''}`}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-3">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    {`${student.firstName || ''} ${student.lastName || ''}`.trim() || 'Utilisateur'}
                  </h1>
                  <p className="text-lg text-gray-600">Étudiant dans « {enrollment.VirtualClassroom.name} »</p>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <span>{student.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>Inscrit le {new Date(enrollment.enrollmentDate).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-right space-y-2">
              <Badge variant={actualStatus === 'ACTIVE' ? 'default' : actualStatus === 'EXPIRED' ? 'destructive' : 'secondary'}>
                {actualStatus === 'ACTIVE' ? 'Actif' : actualStatus === 'EXPIRED' ? 'Expiré' : 'En pause'}
              </Badge>
              {daysLeft !== null && actualStatus === 'ACTIVE' && (
                <p className="text-sm text-gray-600">
                  <Clock className="h-4 w-4 inline mr-1" />
                  {daysLeft > 0 ? `${daysLeft} jours restants` : 'Expire aujourd\'hui'}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-blue-600">{overallProgress}%</p>
                <p className="text-sm text-gray-600">Progression Globale</p>
                <p className="text-xs text-gray-500 mt-1">
                  {totalCompletedChapters}/{totalChapters} chapitres
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-green-600">{submittedAssignments.length}/{assignments.length}</p>
                <p className="text-sm text-gray-600">Devoirs Rendus</p>
                <p className="text-xs text-gray-500 mt-1">
                  {assignments.length > 0 ? Math.round((submittedAssignments.length / assignments.length) * 100) : 0}% complétés
                </p>
              </div>
              <FileText className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-purple-600">{Math.round(averageGrade)}%</p>
                <p className="text-sm text-gray-600">Moyenne Générale</p>
                <p className="text-xs text-gray-500 mt-1">
                  {gradedAssignments.length} devoir(s) noté(s)
                </p>
              </div>
              <Award className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-orange-600">{courseProgressData.filter(c => c.progressPercent > 0).length}/{courseProgressData.length}</p>
                <p className="text-sm text-gray-600">Cours Démarrés</p>
                <p className="text-xs text-gray-500 mt-1">
                  {chatMessages.length} messages chat
                </p>
              </div>
              <BookOpen className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Content */}
      <Tabs defaultValue="courses" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="courses" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Progression des Cours
          </TabsTrigger>
          <TabsTrigger value="assignments" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Devoirs & Notes
          </TabsTrigger>
          <TabsTrigger value="activity" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Activité Récente
          </TabsTrigger>
        </TabsList>

        {/* Courses Progress Tab */}
        <TabsContent value="courses">
          <div className="space-y-4">
            {courseProgressData.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Aucun cours disponible dans cette classe</p>
                </CardContent>
              </Card>
            ) : (
              courseProgressData.map((course) => (
                <Card key={course.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{course.title}</CardTitle>
                        <CardDescription>
                          {course.completedChapters}/{course.totalChapters} chapitres complétés
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">{course.progressPercent}%</div>
                        {course.lastAccess && (
                          <p className="text-xs text-gray-500">
                            Dernier accès: {new Date(course.lastAccess).toLocaleDateString('fr-FR')}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Progress value={course.progressPercent} className="mb-4" />
                    
                    {/* Chapters List */}
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {course.chapters.map((chapter) => {
                        const isCompleted = course.CourseProgress[0]?.progress 
                          ? (() => {
                              try {
                                const progressObj = typeof course.CourseProgress[0].progress === 'string' 
                                  ? JSON.parse(course.CourseProgress[0].progress) 
                                  : course.CourseProgress[0].progress;
                                return progressObj[chapter.id] || false;
                              } catch {
                                return false;
                              }
                            })()
                          : false;

                        return (
                          <div key={chapter.id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50">
                            {isCompleted ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <PlayCircle className="h-4 w-4 text-gray-400" />
                            )}
                            <span className={`text-sm ${isCompleted ? 'text-green-700 font-medium' : 'text-gray-600'}`}>
                              {chapter.title}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments">
          <div className="space-y-4">
            {assignments.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Aucun devoir assigné</p>
                </CardContent>
              </Card>
            ) : (
              assignments.map((assignment) => {
                const submission = assignment.AssignmentSubmission[0];
                const isSubmitted = !!submission;
                const isGraded = submission?.grade !== null;
                const isLate = submission && new Date(submission.submittedAt) > new Date(assignment.dueDate);

                return (
                  <Card key={assignment.id} className="overflow-hidden">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{assignment.title}</CardTitle>
                          <CardDescription className="mt-1">
                            {assignment.description}
                          </CardDescription>
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              Échéance: {new Date(assignment.dueDate).toLocaleDateString('fr-FR')}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          {!isSubmitted ? (
                            <Badge variant="outline" className="bg-gray-50">
                              <XCircle className="h-3 w-3 mr-1" />
                              Non rendu
                            </Badge>
                          ) : isGraded ? (
                            <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
                              <Award className="h-3 w-3 mr-1" />
                              {submission.grade}%
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              <Clock className="h-3 w-3 mr-1" />
                              En attente
                            </Badge>
                          )}
                          {isLate && (
                            <Badge variant="destructive" className="text-xs">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              Rendu en retard
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    
                    {submission && (
                      <CardContent className="pt-0 border-t bg-gray-50/50">
                        <div className="space-y-3">
                          <div>
                            <p className="text-sm font-medium text-gray-700">Contenu de la soumission:</p>
                            <p className="text-sm text-gray-600 bg-white p-3 rounded border mt-1">
                              {submission.content}
                            </p>
                          </div>
                          
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>
                              Soumis le: {new Date(submission.submittedAt).toLocaleDateString('fr-FR')} à {new Date(submission.submittedAt).toLocaleTimeString('fr-FR')}
                            </span>
                            {submission.attachments && (
                              <Button variant="ghost" size="sm" className="h-6 px-2">
                                <Download className="h-3 w-3 mr-1" />
                                Pièces jointes
                              </Button>
                            )}
                          </div>
                          
                          {submission.feedback && (
                            <div className="bg-blue-50 p-3 rounded">
                              <p className="text-sm font-medium text-blue-800">Commentaire du professeur:</p>
                              <p className="text-sm text-blue-700 mt-1">{submission.feedback}</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Messages Chat Récents
                </CardTitle>
              </CardHeader>
              <CardContent>
                {chatMessages.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">Aucun message dans le chat</p>
                ) : (
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {chatMessages.map((message) => (
                      <div key={message.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {student.firstName?.[0]}{student.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900">{message.content}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(message.sentAt).toLocaleDateString('fr-FR')} à {new Date(message.sentAt).toLocaleTimeString('fr-FR')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}