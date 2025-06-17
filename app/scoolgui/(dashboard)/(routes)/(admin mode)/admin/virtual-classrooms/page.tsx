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

export default async function AdminVirtualClassroomsPage() {
  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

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
    orderBy: {
      createdAt: "desc",
    },
  });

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
          {classrooms.map((classroom) => (
            <Card key={classroom.id} className="overflow-hidden shadow-sm border border-border">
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
                <div className="absolute top-4 right-4">
                  <Badge variant={classroom.isActive ? "default" : "outline"}>
                    {classroom.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <CardTitle className="mb-2 text-lg font-semibold text-foreground">
                  {classroom.name}
                </CardTitle>
                <CardDescription className="line-clamp-2 mb-2 text-sm">
                  {classroom.description}
                </CardDescription>
                <p className="text-sm mb-1">
                  Niveau : <span className="font-medium">{classroom.level}</span>
                </p>
                <p className="text-sm">
                  Prix : <span className="font-medium">{parseFloat(classroom.price.toString()).toLocaleString()} GNF</span>
                </p>
              </CardContent>
              <CardFooter className="flex justify-between items-center border-t pt-4 text-sm text-muted-foreground">
                <div className="flex space-x-4">
                  <span>{classroom._count.VirtualClassroomEnrollment} élèves</span>
                  <span>{classroom._count.VirtualCourse} cours</span>
                </div>
                <Link href={`/scoolgui/admin/virtual-classrooms/${classroom.id}`}>
                  <Button variant="outline" size="sm">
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
