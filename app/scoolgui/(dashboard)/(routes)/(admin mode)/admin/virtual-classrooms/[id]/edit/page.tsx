import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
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
import { updateVirtualClassroom } from "@/lib/actions/virtual-classroom";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface PageProps {
  params: {
    id: string;
  };
}

export default async function EditVirtualClassroomPage({ params }: PageProps) {
  const { id } = params;
  
  // Check admin access
  await checkAdminAccess();
  
  // Get current user
  const user = await getCurrentUser();
  if (!user) return null;

  // Get classroom data
  const classroom = await prisma.virtualClassroom.findUnique({
    where: { id }
  });

  if (!classroom) {
    return (
      <div className="p-6">
        <div className="text-center py-20 border rounded-xl border-dashed bg-muted/30 shadow-sm">
          <h2 className="text-2xl font-semibold mb-3">Classe introuvable</h2>
          <p className="text-muted-foreground mb-6">Cette classe n'existe pas ou a été supprimée.</p>
          <Button asChild>
            <Link href="/scoolgui/admin/virtual-classrooms">Retour à la liste</Link>
          </Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-4">
        <Link href={`/scoolgui/admin/virtual-classrooms/${id}`}>
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Modifier la Classe Virtuelle</h1>
          <p className="text-muted-foreground">Modifiez les informations de la classe virtuelle</p>
        </div>
      </div>
      
      <div className="flex justify-center items-center">
        <Card className="w-full max-w-2xl">
          <form action={updateVirtualClassroom}>
            <input type="hidden" name="id" value={classroom.id} />
            <CardHeader>
              <CardTitle>Détails de la Classe</CardTitle>
              <CardDescription>
                Modifiez les informations ci-dessous pour mettre à jour la classe virtuelle.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de la Classe</Label>
                <Input 
                  id="name" 
                  name="name" 
                  placeholder="ex: Développement Web Avancé" 
                  defaultValue={classroom.name}
                  required 
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea 
                  id="description" 
                  name="description" 
                  placeholder="Fournissez une description détaillée de ce que les étudiants vont apprendre..."
                  rows={4}
                  defaultValue={classroom.description}
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="level">Niveau</Label>
                  <Input 
                    id="level" 
                    name="level" 
                    placeholder="ex: Débutant, Intermédiaire, Avancé" 
                    defaultValue={classroom.level}
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="price">Prix (GNF)</Label>
                  <Input 
                    id="price" 
                    name="price" 
                    type="number" 
                    min="0"
                    step="5000.00"
                    placeholder="1000.00" 
                    defaultValue={classroom.price.toString()}
                    required 
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="imageUrl">URL de l'image de couverture (Optionnel)</Label>
                <Input 
                  id="imageUrl" 
                  name="imageUrl" 
                  placeholder="https://example.com/classroom-image.jpg" 
                  defaultValue={classroom.imageUrl || ""}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="isActive">Statut</Label>
                <select 
                  id="isActive" 
                  name="isActive" 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  defaultValue={classroom.isActive ? "true" : "false"}
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" asChild>
                <Link href={`/scoolgui/admin/virtual-classrooms/${id}`}>Annuler</Link>
              </Button>
              <Button type="submit">Sauvegarder les modifications</Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
