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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { db } from "@/lib/db";
import Link from "next/link";
import { ArrowLeft, Camera } from "lucide-react";

interface PageProps {
  params: {
    id: string;
  };
}

export default async function EditStudentPage({ params }: PageProps) {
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
        <div className="mb-6">
          <div className="flex items-center gap-4">
            <Link href={`/admin/users/students/${id}`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour au Profil
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Modifier l'Étudiant</h1>
              <p className="text-muted-foreground">
                Modifiez les informations de l'étudiant
              </p>
            </div>
          </div>
        </div>
        
        <div className="max-w-2xl">
          <Card>
            <form>
              <CardHeader>
                <CardTitle>Informations de l'Étudiant</CardTitle>
                <CardDescription>
                  Mettez à jour les informations personnelles de l'étudiant
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Photo de Profil</Label>
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-xl font-bold">
                        {student.name.substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <Button variant="outline">
                      <Camera className="h-4 w-4 mr-2" />
                      Changer la Photo
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="name">Nom Complet</Label>
                  <Input 
                    id="name"
                    defaultValue={student.name}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email"
                    type="email"
                    defaultValue={student.email}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="classroom">Classe Virtuelle</Label>
                  <select 
                    id="classroom"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="1">Développement Web - Niveau 1</option>
                    <option value="2">Développement Web - Niveau 2</option>
                    <option value="3">Développement Web - Niveau 3</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="status">Statut du Compte</Label>
                  <select 
                    id="status"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="active">Actif</option>
                    <option value="inactive">Inactif</option>
                    <option value="suspended">Suspendu</option>
                  </select>
                </div>
              </CardContent>
              
              <CardFooter className="flex justify-between">
                <Button variant="outline" asChild>
                  <Link href={`/admin/users/students/${id}`}>
                    Annuler
                  </Link>
                </Button>
                <div className="flex gap-2">
                  <Button variant="destructive">
                    Supprimer le Compte
                  </Button>
                  <Button type="submit">
                    Enregistrer les Modifications
                  </Button>
                </div>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}