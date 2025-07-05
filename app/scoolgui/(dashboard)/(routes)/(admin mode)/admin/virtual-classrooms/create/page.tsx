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
import { createVirtualClassroom } from "@/lib/actions/virtual-classroom";

export default async function CreateVirtualClassroomPage() {
  // Check admin access
  await checkAdminAccess();
  
  // Get current user
  const user = await getCurrentUser();
  if (!user) return null;
  
  return (
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Créer une Classe Virtuelle</h1>
          <p className="text-muted-foreground">Créez une nouvelle classe virtuelle pour l'enseignement et l'apprentissage</p>
        </div>
        
        <div className=" flex justify-center items-center">
          <Card>
            <form action={createVirtualClassroom}>
              <CardHeader>
                <CardTitle>Détails de la Classe</CardTitle>
                <CardDescription>
                  Remplissez les informations ci-dessous pour créer une nouvelle classe virtuelle.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom de la Classe</Label>
                  <Input 
                    id="name" 
                    name="name" 
                    placeholder="ex: Développement Web Avancé" 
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
                      required 
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" asChild>
                  <a href="/scoolgui/admin/virtual-classrooms">Annuler</a>
                </Button>
                <Button type="submit">Créer la Classe</Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
  );
}