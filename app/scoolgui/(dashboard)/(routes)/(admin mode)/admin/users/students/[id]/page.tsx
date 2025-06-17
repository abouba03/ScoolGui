import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { DashboardLayout } from "@/components/dashboard/layout";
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
import { db } from "@/lib/db";
import Link from "next/link";
import { 
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  GraduationCap,
  Mail,
  Phone,
  Calendar,
  Edit
} from "lucide-react";

interface PageProps {
  params: {
    id: string;
  };
}

export default async function StudentProfilePage({ params }: PageProps) {
  const { id } = params;
  
  // Check admin access
  await checkAdminAccess();
  
  // Get current user
  const user = await getCurrentUser();
  if (!user) return null;
  
  // Get student details
  const student = await db.user.findUnique({
    where: { id }
  });
  
  if (!student) {
    return (
      <DashboardLayout role={user.role} user={user}>
        <div className="p-6">
          <div className="flex items-center mb-6">
            <Link href="/admin/users/students">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour aux Étudiants
              </Button>
            </Link>
          </div>
          
          <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg border border-dashed">
            <h3 className="text-xl font-medium mb-2">Étudiant Non Trouvé</h3>
            <p className="text-muted-foreground mb-4">L'étudiant que vous recherchez n'existe pas.</p>
            <Link href="/admin/users/students">
              <Button>
                Retour à la Liste
              </Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout role={user.role} user={user}>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/users/students">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Profil Étudiant</h1>
              <p className="text-muted-foreground">
                Détails et progression de l'étudiant
              </p>
            </div>
          </div>
          <Link href={`/admin/users/students/${id}/edit`}>
            <Button>
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Button>
          </Link>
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
                      {student.name.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-2">{student.name}</h2>
                    <div className="flex items-center gap-4 text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span>{student.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>Inscrit le {new Date(student.createdAt).toLocaleDateString()}</span>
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
                        <span className="text-2xl font-bold">12</span>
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
                        <span className="text-2xl font-bold">8</span>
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
                        <span className="text-2xl font-bold">85%</span>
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
                <CardDescription>
                  Avancement dans les différents cours
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Introduction au Développement Web</span>
                      <span className="text-sm font-medium">75%</span>
                    </div>
                    <Progress value={75} className="h-2" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Styles avec CSS</span>
                      <span className="text-sm font-medium">60%</span>
                    </div>
                    <Progress value={60} className="h-2" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">JavaScript Basics</span>
                      <span className="text-sm font-medium">45%</span>
                    </div>
                    <Progress value={45} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Derniers Devoirs</CardTitle>
                <CardDescription>
                  Devoirs récemment soumis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div>
                      <h4 className="font-medium">Créer une Page Web Simple</h4>
                      <p className="text-sm text-muted-foreground">Soumis le 15 mars 2024</p>
                    </div>
                    <Badge variant="outline" className="bg-primary/10">85/100</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div>
                      <h4 className="font-medium">Exercices CSS Flexbox</h4>
                      <p className="text-sm text-muted-foreground">Soumis le 10 mars 2024</p>
                    </div>
                    <Badge variant="outline" className="bg-primary/10">92/100</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Classe Virtuelle</CardTitle>
                <CardDescription>
                  Informations sur la classe
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <h3 className="font-medium mb-1">Développement Web - Niveau 1</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Inscrit depuis 45 jours</span>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Progression Globale</span>
                      <span className="text-sm font-medium">65%</span>
                    </div>
                    <Progress value={65} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Mail className="h-4 w-4 mr-2" />
                  Envoyer un Email
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  Voir les Devoirs
                </Button>
                <Button variant="destructive" className="w-full justify-start">
                  Désactiver le Compte
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}