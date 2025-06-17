"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Users, Clock, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface VirtualClassroom {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  _count: {
    VirtualClassroomEnrollment: number;
  };
  teacherName?: string;
}

export default function VirtualClassroomsPage() {
  const [classrooms, setClassrooms] = useState<VirtualClassroom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchClassrooms() {
      try {
        const res = await fetch("/api/virtual-classrooms", { cache: "no-store" });
        const data = await res.json();
        setClassrooms(data);
      } catch (error) {
        console.error("Erreur lors du chargement des classes virtuelles:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchClassrooms();
  }, []);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">🎓 Classes Virtuelles</h1>
        <p className="text-muted-foreground">
          Parcourez toutes les classes disponibles et commencez votre apprentissage.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <Loader2 className="animate-spin w-5 h-5 mr-2" />
          Chargement des classes...
        </div>
      ) : classrooms.length === 0 ? (
        <p className="text-muted-foreground">Aucune classe virtuelle disponible pour le moment.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {classrooms.map((classroom) => (
            <Card
              key={classroom.id}
              className="hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold truncate">{classroom.name}</CardTitle>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-xs px-2",
                      !classroom.isActive && "bg-destructive/10 text-destructive"
                    )}
                  >
                    {classroom.isActive ? "Active" : "Inactif"}
                  </Badge>
                </div>
                <CardDescription className="text-sm line-clamp-2">
                  {classroom.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="text-sm text-muted-foreground space-y-2">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" />
                  <span>{classroom.teacherName ?? "Professeur inconnu"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>{classroom._count.VirtualClassroomEnrollment} inscrit(s)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Créée le {new Date(classroom.createdAt).toLocaleDateString()}</span>
                </div>
              </CardContent>

              <CardFooter className="justify-end">
                <Link href={`/classes-virtuelles/${classroom.id}/courses`}>
                  <Button size="sm" className="text-sm">
                    Accéder à la classe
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
