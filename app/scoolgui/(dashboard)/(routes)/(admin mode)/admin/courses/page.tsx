import { getCurrentUser } from "@/lib/utils/auth";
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
import Link from "next/link";
import { Plus, BookOpen, Users, Clock } from "lucide-react";
import { prisma } from "@/lib/db";

export default async function AdminCoursesPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  // Get all courses with their classrooms
  const courses = await prisma.virtualCourse.findMany({
    include: {
      VirtualClassroom: true
    }
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Cours</h1>
          <p className="text-muted-foreground">
            Gérez tous les cours de la plateforme
          </p>
        </div>
        <Link href="/scoolgui/admin/courses/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Créer un Cours
          </Button>
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg border border-dashed">
          <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Aucun Cours</h3>
          <p className="text-muted-foreground mb-4">Commencez par créer votre premier cours</p>
          <Link href="/scoolgui/admin/courses/create">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Créer un Cours
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Card key={course.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <Badge variant={course.isPublished ? "default" : "outline"}>
                    {course.isPublished ? "Publié" : "Brouillon"}
                  </Badge>
                </div>
                <CardTitle className="line-clamp-1">{course.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {course.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>Classe: {course.VirtualClassroom.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>
                      Créé le {new Date(course.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <div className="flex gap-2 w-full">
                  <Button variant="outline" className="flex-1" asChild>
                    <Link href={`/scoolgui/admin/courses/${course.id}/edit`}>
                      Modifier
                    </Link>
                  </Button>
                  <Button className="flex-1" asChild>
                    <Link href={`/scoolgui/admin/courses/${course.id}`}>
                      Voir
                    </Link>
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}