//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(admin mode)\admin\virtual-classrooms\[id]\_components\ClassroomStudentsTab.tsx
"use client";

import { Users, MoreVertical } from "lucide-react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Student {
  id: string;
  name: string;
  email: string;
}

interface Enrollment {
  id: string;
  studentId: string;
  enrollmentDate: Date;
  paymentStatus: string;
  completionPercent: number;
  isActive: boolean;
  student: Student;
}

interface ClassroomStudentsTabProps {
  enrollments: Enrollment[];
  classroomId: string; // ✅ ajout ici
}

export function ClassroomStudentsTab({ enrollments, classroomId }: ClassroomStudentsTabProps) {

  return (
    <div className="overflow-x-auto">
      {enrollments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-xl border border-dashed shadow-sm">
          <Users className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Aucun élève inscrit</h3>
          <p className="text-sm text-muted-foreground text-center">
            Les élèves apparaîtront ici une fois inscrits à cette classe virtuelle.
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Élève</TableHead>
              <TableHead>Date d’inscription</TableHead>
              <TableHead>Paiement</TableHead>
              <TableHead>Progression</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {enrollments.map((enrollment) => (
              <TableRow key={enrollment.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-xs font-semibold uppercase">
                        {enrollment.student.name.substring(0, 2)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {enrollment.student.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {enrollment.student.email}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  {new Date(enrollment.enrollmentDate).toLocaleDateString("fr-FR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      enrollment.paymentStatus === "COMPLETED" ? "default" : "outline"
                    }
                    className={
                      enrollment.paymentStatus === "COMPLETED"
                        ? "bg-green-500 text-white"
                        : ""
                    }
                  >
                    {enrollment.paymentStatus === "COMPLETED"
                      ? "Payé"
                      : "En attente"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 min-w-[120px]">
                    <div className="w-full bg-muted rounded-full h-2.5">
                      <div
                        className="bg-primary h-2.5 rounded-full transition-all duration-300"
                        style={{ width: `${enrollment.completionPercent}%` }}
                      />
                    </div>
                    <span className="text-xs">
                      {enrollment.completionPercent}%
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/students/${enrollment.student.id}`}>
                          Voir le profil
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>Envoyer un message</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        Retirer de la classe
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
