import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { DashboardLayout } from "@/components/dashboard/layout";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { db } from "@/lib/db";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, GripVertical, Video, FileText, Presentation, ChevronDown, ChevronRight, Edit, Save, X } from "lucide-react";

interface PageProps {
  params: {
    id: string;
  };
}

export default async function EditCoursePage({ params }: PageProps) {
  const { id } = params;
  
  // Check admin access
  await checkAdminAccess();
  
  // Get current user
  const user = await getCurrentUser();
  if (!user) return null;
  
  // Get course details
  const course = await db.virtualCourse.findUnique({
    where: { id },
    include: {
      classroom: true
    }
  });
  
  if (!course) {
    return (
      <DashboardLayout role={user.role} user={user}>
        <div className="p-6">
          <div className="flex items-center mb-6">
            <Link href="/admin/courses">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour aux Cours
              </Button>
            </Link>
          </div>
          
          <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg border border-dashed">
            <h3 className="text-xl font-medium mb-2">Cours Non Trouvé</h3>
            <p className="text-muted-foreground mb-4">Le cours que vous recherchez n'existe pas.</p>
            <Link href="/admin/courses">
              <Button>
                Retour aux Cours
              </Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }
  
  // Ensure content type exists with a default value
  const contentType = course.content?.type || 'video';
  
  return (
    <DashboardLayout role={user.role} user={user}>
      <div className="p-6">
        <div className="mb-6">
          <div className="flex items-center gap-4">
            <Link href="/admin/courses">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Modifier le Cours</h1>
              <p className="text-muted-foreground">
                Modifiez les détails et le contenu du cours
              </p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informations Générales</CardTitle>
                <CardDescription>
                  Modifiez les informations de base du cours
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Titre du Cours</Label>
                  <Input 
                    id="title" 
                    defaultValue={course.title}
                    placeholder="ex: Introduction au Développement Web" 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    defaultValue={course.description}
                    placeholder="Décrivez le contenu et les objectifs du cours..."
                    rows={4}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant={course.isPublished ? "default" : "outline"}>
                      {course.isPublished ? "Publié" : "Brouillon"}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Dernière modification le {new Date(course.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <Button>
                    <Save className="h-4 w-4 mr-2" />
                    Enregistrer
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Chapitres du Cours</CardTitle>
                    <CardDescription>
                      Gérez la structure et le contenu des chapitres
                    </CardDescription>
                  </div>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter un Chapitre
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px] pr-4">
                  <div className="space-y-4">
                    {/* Example chapters */}
                    {[1, 2, 3].map((chapter, index) => (
                      <div key={index} className="border rounded-lg">
                        <div className="flex items-center gap-2 p-4">
                          <GripVertical className="h-5 w-5 text-muted-foreground cursor-move" />
                          <div className="flex-grow">
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">Chapitre {chapter}</h3>
                              <Badge variant="outline">3 sections</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Introduction aux concepts de base
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon">
                              <ChevronDown className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="border-t px-4 py-2 bg-muted/30">
                          <div className="space-y-2">
                            {/* Example sections */}
                            {[1, 2, 3].map((section, sIndex) => (
                              <div 
                                key={sIndex}
                                className="flex items-center gap-2 p-2 rounded-md hover:bg-muted"
                              >
                                <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                                <Video className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm flex-grow">Section {section}</span>
                                <div className="flex items-center gap-1">
                                  <Button variant="ghost" size="icon">
                                    <Edit className="h-3 w-3" />
                                  </Button>
                                  <Button variant="ghost" size="icon">
                                    <Trash2 className="h-3 w-3 text-destructive" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                            
                            <Button variant="ghost" size="sm" className="w-full">
                              <Plus className="h-4 w-4 mr-2" />
                              Ajouter une Section
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
          
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres du Cours</CardTitle>
                <CardDescription>
                  Configuration et options du cours
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Classe Virtuelle</Label>
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-xs font-medium">
                        {course.classroom.name.substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{course.classroom.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Niveau: {course.classroom.level}
                      </p>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <Label>Type de Contenu</Label>
                  <div className="grid grid-cols-3 gap-2">
                    <Button 
                      variant="outline" 
                      className={`flex-col h-auto py-4 ${contentType === 'video' ? 'border-primary' : ''}`}
                    >
                      <Video className="h-6 w-6 mb-2" />
                      <span className="text-xs">Vidéo</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className={`flex-col h-auto py-4 ${contentType === 'slides' ? 'border-primary' : ''}`}
                    >
                      <Presentation className="h-6 w-6 mb-2" />
                      <span className="text-xs">Slides</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className={`flex-col h-auto py-4 ${contentType === 'text' ? 'border-primary' : ''}`}
                    >
                      <FileText className="h-6 w-6 mb-2" />
                      <span className="text-xs">Texte</span>
                    </Button>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <Label htmlFor="order">Ordre dans la Classe</Label>
                  <Input 
                    id="order" 
                    type="number" 
                    min="1"
                    defaultValue={course.order}
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isPublished"
                    defaultChecked={course.isPublished}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <Label htmlFor="isPublished">Cours publié</Label>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="destructive" className="w-full">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer le Cours
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}