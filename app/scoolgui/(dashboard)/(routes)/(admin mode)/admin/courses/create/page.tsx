import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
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
import { createCourse } from "@/lib/actions/course";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";

export default async function CreateCoursePage() {
  // Check admin access
  await checkAdminAccess();
  
  // Get current user
  const user = await getCurrentUser();
  if (!user) return null;
  
  // Get all active classrooms for selection
  const classrooms = await prisma.virtualClassroom.findMany({
    where: {
      isActive: true
    }
  });
  
  return (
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
              <h1 className="text-3xl font-bold">Créer un Cours</h1>
              <p className="text-muted-foreground">Créez un nouveau cours pour une classe virtuelle</p>
            </div>
          </div>
        </div>
        
        <div className="max-w-3xl">
          <Card>
            <form action={createCourse}>
              <CardHeader>
                <CardTitle>Détails du Cours</CardTitle>
                <CardDescription>
                  Remplissez les informations ci-dessous pour créer un nouveau cours.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Titre du Cours</Label>
                  <Input 
                    id="title" 
                    name="title" 
                    placeholder="ex: Introduction au Développement Web" 
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    name="description" 
                    placeholder="Décrivez le contenu et les objectifs du cours..."
                    rows={4}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="classroomId">Classe Virtuelle</Label>
                  <select 
                    id="classroomId"
                    name="classroomId"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    required
                  >
                    <option value="">Sélectionnez une classe</option>
                    {classrooms.map((classroom) => (
                      <option key={classroom.id} value={classroom.id}>
                        {classroom.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="contentType">Type de Contenu</Label>
                  <select 
                    id="contentType"
                    name="contentType"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    required
                  >
                    <option value="video">Vidéo</option>
                    <option value="slides">Diapositives</option>
                    <option value="text">Texte</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="order">Ordre dans la Classe</Label>
                  <Input 
                    id="order" 
                    name="order" 
                    type="number" 
                    min="1"
                    placeholder="1" 
                    required 
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isPublished"
                    name="isPublished"
                    value="true"
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <Label htmlFor="isPublished">Publier immédiatement</Label>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" asChild>
                  <Link href="/admin/courses">Annuler</Link>
                </Button>
                <Button type="submit">Créer le Cours</Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
  );
}