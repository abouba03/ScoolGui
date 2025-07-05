"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { deleteVirtualClassroom } from "@/lib/actions/virtual-classroom";
import { useTransition } from "react";

interface Props {
  id: string;
}

export default function ClassroomHeaderActions({ id }: Props) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (
      confirm(
        "Êtes-vous sûr de vouloir supprimer cette classe ? Cette action est irréversible."
      )
    ) {
      startTransition(() => {
        deleteVirtualClassroom(id);
      });
    }
  };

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

        <Button
          type="button"
          variant="destructive"
          size="sm"
          className="flex items-center gap-2"
          onClick={handleDelete}
          disabled={isPending}
        >
          <Trash2 className="h-4 w-4" />
          {isPending ? "Suppression..." : "Supprimer"}
        </Button>
      </div>
    </div>
  );
}
