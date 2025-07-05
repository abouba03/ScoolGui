import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectTrigger, 
  SelectValue, 
  SelectContent, 
  SelectItem 
} from "@/components/ui/select";
import SortControls from "./_components/SortControls";

interface PageProps {
  searchParams?: Promise<{
    sortBy?: string;
    order?: string;
  }>;
}

export default async function AdminVirtualClassroomsPage({ searchParams }: PageProps) {
  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

  const resolvedSearchParams = await searchParams;
  const sortBy = resolvedSearchParams?.sortBy || 'createdAt';
  const order = resolvedSearchParams?.order || 'desc';

  // Définir les options de tri
  const getSortOptions = () => {
    switch (sortBy) {
      case 'name':
        return { name: order as 'asc' | 'desc' };
      case 'price':
        return { price: order as 'asc' | 'desc' };
      case 'level':
        return { level: order as 'asc' | 'desc' };
      case 'status':
        return { isActive: order as 'asc' | 'desc' };
      default:
        return { createdAt: order as 'asc' | 'desc' };
    }
  };

  const classrooms = await prisma.virtualClassroom.findMany({
    include: {
      _count: {
        select: {
          VirtualClassroomEnrollment: true,
          VirtualClassroomTeacher: true,
          VirtualCourse: true,
        },
      },
    },
    orderBy: getSortOptions(),
  });

  // Trier manuellement pour les cas complexes (comme le nombre d'étudiants)
  const sortedClassrooms = sortBy === 'students' 
    ? classrooms.sort((a, b) => {
        const countA = a._count.VirtualClassroomEnrollment;
        const countB = b._count.VirtualClassroomEnrollment;
        return order === 'desc' ? countB - countA : countA - countB;
      })
    : classrooms;

  return (
    <div className="p-4 md:p-6 max-w-screen-2xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestion des classes virtuelles</h1>
          <p className="text-muted-foreground">Gérez toutes les classes virtuelles disponibles sur la plateforme</p>
        </div>
        <Link href="/scoolgui/admin/virtual-classrooms/create">
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Créer une classe
          </Button>
        </Link>
      </div>

      {/* Options de tri avec client component */}
      <SortControls currentSortBy={sortBy} currentOrder={order} />

      {/* Statistiques rapides */}
      <div className="flex items-center gap-4 mb-6 text-sm text-muted-foreground bg-muted/30 rounded-lg p-4">
        <span>Total : {classrooms.length} classes</span>
        <span>Actives : {classrooms.filter(c => c.isActive).length}</span>
        <span>Inactives : {classrooms.filter(c => !c.isActive).length}</span>
      </div>
      {classrooms.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-xl border border-dashed">
          <h3 className="text-xl font-semibold mb-3">Aucune classe encore disponible</h3>
          <p className="text-muted-foreground mb-4">Commencez par créer votre première classe virtuelle</p>
          <Link href="/scoolgui/admin/virtual-classrooms/create">
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Créer une classe
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedClassrooms.map((classroom) => (
            <Card key={classroom.id} className="overflow-hidden shadow-sm border border-border hover:shadow-md transition-shadow duration-200">
              <CardHeader className="relative pb-0">
                {classroom.imageUrl ? (
                  <div className="w-full h-40 overflow-hidden rounded-t-lg">
                    <img
                      src={classroom.imageUrl}
                      alt={classroom.name}
                      className="w-full h-full object-cover transition-transform duration-200 hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className="w-full h-40 bg-gradient-to-r from-primary/10 to-secondary/10 flex items-center justify-center rounded-t-lg">
                    <span className="text-2xl font-bold text-primary/70">
                      {classroom.name.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="absolute top-4 right-4 flex gap-2">
                  <Badge variant={classroom.isActive ? "default" : "outline"}>
                    {classroom.isActive ? "Active" : "Inactive"}
                  </Badge>
                  {classroom._count.VirtualClassroomEnrollment > 0 && (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                      {classroom._count.VirtualClassroomEnrollment} élève{classroom._count.VirtualClassroomEnrollment > 1 ? 's' : ''}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <CardTitle className="mb-2 text-lg font-semibold text-foreground line-clamp-1">
                  {classroom.name}
                </CardTitle>
                <CardDescription className="line-clamp-2 mb-3 text-sm">
                  {classroom.description}
                </CardDescription>
                <div className="space-y-1 text-sm">
                  <p>
                    Niveau : <span className="font-medium text-primary">{classroom.level}</span>
                  </p>
                  <p>
                    Prix : <span className="font-medium text-green-600">{parseFloat(classroom.price.toString()).toLocaleString()} GNF</span>
                  </p>
                  <p>
                    Cours : <span className="font-medium text-blue-600">{classroom._count.VirtualCourse}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Créée le {new Date(classroom.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between items-center border-t pt-4 text-sm text-muted-foreground">
                <div className="flex space-x-3 text-xs">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    {classroom._count.VirtualClassroomEnrollment} élèves
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    {classroom._count.VirtualCourse} cours
                  </span>
                </div>
                <Link href={`/scoolgui/admin/virtual-classrooms/${classroom.id}`}>
                  <Button variant="outline" size="sm" className="hover:bg-primary hover:text-white transition-colors">
                    Gérer
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
