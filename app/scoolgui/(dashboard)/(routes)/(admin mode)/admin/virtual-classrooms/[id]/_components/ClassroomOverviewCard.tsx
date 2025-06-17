import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, BookOpen, FileText } from "lucide-react";

interface ClassroomOverviewCardProps {
  classroom: {
    id: string;
    name: string;
    description: string;
    level: string;
    price: number | string;
    imageUrl: string | null;
    isActive: boolean;
    User: {
      name: string;
      email: string;
    } | null;
    createdAt: Date;
    VirtualClassroomEnrollment: any[];
    Assignment: any[];
    VirtualCourse: any[];
  };
}

export function ClassroomOverviewCard({ classroom }: ClassroomOverviewCardProps) {
  return (
    <Card className="w-full">
      <CardHeader className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <CardTitle className="text-2xl text-foreground">{classroom.name}</CardTitle>
            <Badge variant={classroom.isActive ? "default" : "outline"}>
              {classroom.isActive ? "Active" : "Inactive"}
            </Badge>
          </div>
          <CardDescription className="text-muted-foreground">{classroom.description}</CardDescription>
        </div>

        <div className="text-left sm:text-right space-y-1">
          <p className="text-lg font-semibold text-foreground">
            {parseFloat(classroom.price.toString()).toLocaleString("fr-GN")} GNF
          </p>
          <p className="text-sm text-muted-foreground">Niveau : {classroom.level}</p>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col items-center justify-center p-4 bg-muted/40 rounded-lg shadow-sm">
            <Users className="h-7 w-7 text-primary mb-1" />
            <span className="text-2xl font-bold text-foreground">
              {classroom.VirtualClassroomEnrollment.length}
            </span>
            <span className="text-sm text-muted-foreground">Étudiants</span>
          </div>

          <div className="flex flex-col items-center justify-center p-4 bg-muted/40 rounded-lg shadow-sm">
            <BookOpen className="h-7 w-7 text-primary mb-1" />
            <span className="text-2xl font-bold text-foreground">
              {classroom.VirtualCourse.length}
            </span>
            <span className="text-sm text-muted-foreground">Cours</span>
          </div>

          <div className="flex flex-col items-center justify-center p-4 bg-muted/40 rounded-lg shadow-sm">
            <FileText className="h-7 w-7 text-primary mb-1" />
            <span className="text-2xl font-bold text-foreground">
              {classroom.Assignment.length}
            </span>
            <span className="text-sm text-muted-foreground">Devoirs</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">Créée par</h3>
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                {classroom.User?.name?.substring(0, 2).toUpperCase() || "--"}
              </div>
              <div className="leading-tight">
                <p className="font-medium text-foreground">{classroom.User?.name}</p>
                <p className="text-xs text-muted-foreground">{classroom.User?.email}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">Date de création</h3>
            <p className="text-sm text-foreground">
              {new Date(classroom.createdAt).toLocaleDateString("fr-FR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
