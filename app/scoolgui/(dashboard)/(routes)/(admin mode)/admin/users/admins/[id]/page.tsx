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
import { db } from "@/lib/db";
import Link from "next/link";
import { 
  ArrowLeft,
  Mail,
  Calendar,
  Shield,
  Edit,
  Key,
  AlertTriangle
} from "lucide-react";

interface PageProps {
  params: {
    id: string;
  };
}

export default async function AdminProfilePage({ params }: PageProps) {
  const { id } = params;
  
  // Check admin access
  await checkAdminAccess();
  
  // Get current user
  const user = await getCurrentUser();
  if (!user) return null;
  
  // Get admin details
  const admin = await db.user.findUnique({
    where: { id }
  });
  
  if (!admin) {
    return (
      <DashboardLayout role={user.role} user={user}>
        <div className="p-6">
          <div className="flex items-center mb-6">
            <Link href="/admin/users/admins">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour aux Administrateurs
              </Button>
            </Link>
          </div>
          
          <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg border border-dashed">
            <h3 className="text-xl font-medium mb-2">Administrateur Non Trouvé</h3>
            <p className="text-muted-foreground mb-4">L'administrateur que vous recherchez n'existe pas.</p>
            <Link href="/admin/users/admins">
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
            <Link href="/admin/users/admins">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Profil Administrateur</h1>
              <p className="text-muted-foreground">
                Détails et permissions de l'administrateur
              </p>
            </div>
          </div>
          <Link href={`/admin/users/admins/${id}/edit`}>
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
                    <Shield className="h-12 w-12 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-2">{admin.name}</h2>
                    <div className="flex items-center gap-4 text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span>{admin.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>Inscrit le {new Date(admin.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="default">Administrateur</Badge>
                    <Badge variant="outline">Actif</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Activité Récente</CardTitle>
                <CardDescription>
                  Historique des actions administratives
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center text-muted-foreground py-8">
                  Aucune activité récente à afficher
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Key className="h-4 w-4 mr-2" />
                  Réinitialiser le Mot de Passe
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Mail className="h-4 w-4 mr-2" />
                  Envoyer un Email
                </Button>
                <Button variant="destructive" className="w-full justify-start">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Révoquer les Droits Admin
                </Button>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Permissions</CardTitle>
                <CardDescription>
                  Droits d'accès actuels
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Gestion des Classes</span>
                    <Badge variant="outline">Autorisé</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Gestion des Utilisateurs</span>
                    <Badge variant="outline">Autorisé</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Gestion des Cours</span>
                    <Badge variant="outline">Autorisé</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Gestion des Devoirs</span>
                    <Badge variant="outline">Autorisé</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}