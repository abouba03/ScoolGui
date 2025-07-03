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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { createCourse } from "@/lib/actions/course";
import Link from "next/link";
import { 
  ArrowLeft, 
  Plus, 
  GripVertical, 
  Trash2, 
  Edit, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle 
} from "lucide-react";

interface PageProps {
  params: {
    id: string;
  };
}

export default async function CreateCoursePage({ params }: PageProps) {
  const { id } = params;
  
  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center gap-4">
          <Link href={`/admin/virtual-classrooms/${id}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à la Classe
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Créer un Cours</h1>
            <p className="text-muted-foreground">Ajoutez un nouveau cours à cette classe virtuelle</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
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
                  <Input id="title" name="title" placeholder="ex: Introduction à Python" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" rows={4} placeholder="Description du cours" required />
                </div>

                <input type="hidden" name="classroomId" value={id} />

                <div className="space-y-2">
                  <Label htmlFor="order">Ordre</Label>
                  <Input id="order" name="order" type="number" min="1" placeholder="1" required />
                </div>

                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="isPublished" name="isPublished" value="true" className="h-4 w-4" />
                  <Label htmlFor="isPublished">Publier immédiatement</Label>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" asChild>
                  <Link href={`/admin/virtual-classrooms/${id}`}>Annuler</Link>
                </Button>
                <Button type="submit">Créer le Cours</Button>
              </CardFooter>
            </form>
          </Card>

          {/* Tu peux ajouter ici l'affichage dynamique des chapitres si tu veux */}
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Progression</CardTitle>
              <CardDescription>État d'avancement du cours</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Informations de Base</p>
                  <p className="text-sm text-muted-foreground">Titre et description</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Ordre</p>
                  <p className="text-sm text-muted-foreground">Position dans la liste</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
