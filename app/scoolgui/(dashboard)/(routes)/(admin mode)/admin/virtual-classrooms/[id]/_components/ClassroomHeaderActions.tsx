"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { deleteVirtualClassroom } from "@/lib/actions/virtual-classroom";

interface Props {
  id: string;
}

export default function ClassroomHeaderActions({ id }: Props) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
      <Link href="/scoolgui/admin/virtual-classrooms">
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" />
          Retour aux classes
        </Button>
      </Link>

      <div className="flex items-center gap-2">
        <Link href={`/scoolgui/admin/virtual-classrooms/${id}/edit`}>
          <Button variant="secondary" size="sm" className="flex items-center gap-2">
            <Edit className="h-4 w-4" />
            Modifier
          </Button>
        </Link>

        <form action={deleteVirtualClassroom.bind(null, id)}>
          <Button
            type="submit"
            variant="destructive"
            size="sm"
            className="flex items-center gap-2"
            onClick={(e) => {
              if (!confirm("Êtes-vous sûr de vouloir supprimer cette classe ?")) {
                e.preventDefault();
              }
            }}
          >
            <Trash2 className="h-4 w-4" />
            Supprimer
          </Button>
        </form>
      </div>
    </div>
  );
}
