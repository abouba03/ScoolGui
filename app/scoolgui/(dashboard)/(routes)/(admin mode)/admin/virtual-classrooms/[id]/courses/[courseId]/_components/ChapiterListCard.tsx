// components/ChapterListCard.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit, GripVertical } from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { reorderVirtualChapters } from "@/lib/actions/virtual-chapter";
import { toast } from "sonner";

interface Chapter {
  id: string;
  title: string;
  isPublished: boolean;
  position: number;
}

interface Props {
  chapters: Chapter[];
  courseId: string;
  classroomId: string;
}

export default function ChapterListCard({ chapters, courseId, classroomId }: Props) {
  const [items, setItems] = useState(chapters);

  useEffect(() => {
    setItems(chapters);
  }, [chapters]);

  const sensors = useSensors(useSensor(PointerSensor));

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over?.id);
      const newItems = arrayMove(items, oldIndex, newIndex);
      setItems(newItems);

      try {
        await reorderVirtualChapters(courseId, newItems.map((item) => item.id));
        toast.success("Ordre des chapitres mis à jour !");
      } catch (error) {
        toast.error("Erreur lors de la mise à jour de l'ordre");
        console.error(error);
      }
    }
  }

  return (
    <Card className="mt-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Chapitres du Cours</CardTitle>
            <CardDescription>Réorganisez, modifiez ou ajoutez les chapitres.</CardDescription>
          </div>
          <Button
            variant="outline"
            asChild
            className="bg-primary/10 text-primary hover:bg-primary/20"
          >
            <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/courses/${courseId}/chapters/create`}>
              <Plus className="h-4 w-4 mr-2" /> Ajouter
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px] pr-4">
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Aucun chapitre n’a encore été ajouté.
            </p>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-3">
                  {items.map((chapter) => (
                    <SortableChapterItem
                      key={chapter.id}
                      chapter={chapter}
                      courseId={courseId}
                      classroomId={classroomId}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function SortableChapterItem({ chapter, courseId, classroomId }: { chapter: Chapter; courseId: string; classroomId: string }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: chapter.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-muted/30 border border-border rounded-lg px-4 py-3 flex items-center justify-between hover:shadow-sm",
        "transition-all"
      )}
    >
      <div className="flex items-center gap-4">
        <div {...attributes} {...listeners} className="cursor-grab">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
        <div>
          <p className="font-medium leading-none">{chapter.title}</p>
          <p className="text-sm text-muted-foreground">
            {chapter.isPublished ? "Publié" : "Brouillon"}
          </p>
        </div>
      </div>
      <Link
        href={`/scoolgui/admin/virtual-classrooms/${classroomId}/courses/${courseId}/chapters/${chapter.id}`}
        className="text-primary hover:underline text-sm flex items-center gap-1"
      >
        <Edit className="h-4 w-4" /> Modifier
      </Link>
    </div>
  );
}
