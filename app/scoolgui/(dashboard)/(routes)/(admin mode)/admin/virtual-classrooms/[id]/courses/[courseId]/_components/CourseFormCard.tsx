"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Save, Pencil, X } from "lucide-react";
import Link from "next/link";
import { updateCourse } from "@/lib/actions/course";
import { Badge } from "@/components/ui/badge";
import Editor from "@/components/editor"; // ✅ chemin à adapter selon ton projet
import QuillViewer from "@/components/QuillViewer";

interface CourseFormCardProps {
  id: string;
  course: {
    id: string;
    title: string;
    description: string | null;
    order: number;
    isPublished: boolean;
  };
}

export default function CourseFormCard({ id, course }: CourseFormCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editorValue, setEditorValue] = useState(course.description || "");

  return (
    <form action={updateCourse}>
      <input type="hidden" name="id" value={course.id} />
      <input type="hidden" name="classroomId" value={id} />
      <input type="hidden" name="description" value={editorValue} /> {/* 🔥 Pour envoyer l’HTML */}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Informations du Cours</CardTitle>
            <CardDescription>
              {isEditing
                ? "Modifiez les informations de base du cours"
                : "Aperçu des informations du cours"}
            </CardDescription>
          </div>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              <Pencil className="h-4 w-4 mr-1" />
              Modifier
            </Button>
          )}
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Titre du Cours</Label>
            {isEditing ? (
              <Input id="title" name="title" defaultValue={course.title} required />
            ) : (
              <p className="text-sm text-muted-foreground">{course.title}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            {isEditing ? (
              <Editor value={editorValue} onChange={setEditorValue} />
            ) : (
              <QuillViewer
                html={editorValue || "<p></p>"}
                className="prose dark:prose-invert max-w-none text-sm text-muted-foreground"
              />
            )}
          </div>

          <div className="space-y-2">
            <Label>Statut </Label>
            {isEditing ? (
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPublished"
                  name="isPublished"
                  defaultChecked={course.isPublished}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="isPublished">Cours publié</Label>
              </div>
            ) : (
              <Badge variant={course.isPublished ? "default" : "outline"}>
                {course.isPublished ? "Publié" : "Brouillon"}
              </Badge>
            )}
          </div>
        </CardContent>

        {isEditing && (
          <CardFooter className="flex justify-between">
            <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
              <X className="h-4 w-4 mr-2" />
              Annuler
            </Button>
            <Button type="submit">
              <Save className="h-4 w-4 mr-2" />
              Enregistrer
            </Button>
          </CardFooter>
        )}
      </Card>
    </form>
  );
}
