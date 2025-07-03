import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import {
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createVirtualChapter } from "@/lib/actions/virtual-chapter";
import Link from "next/link";
import {
  ArrowLeft, Save
} from "lucide-react";

interface PageProps {
  params: {
    id: string;
    courseId: string;
  };
}

export default async function VirtualChapterPage({ params }: PageProps) {
  const { id, courseId } = params;

  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href={`/scoolgui/admin/virtual-classrooms/${id}/courses/${courseId}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour au Cours
            </Button>
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold">Créer un Chapitre</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Ajoutez un nouveau chapitre au cours.
        </p>
      </div>

      <form action={createVirtualChapter}>
        <input type="hidden" name="courseId" value={courseId} />

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Partie principale */}
          <div className="flex-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informations du Chapitre</CardTitle>
                <CardDescription>
                  Remplissez les détails de base du chapitre
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Titre du Chapitre</Label>
                  <Input
                    id="title"
                    name="title"
                    required
                    placeholder="ex: Introduction aux Bases"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    rows={4}
                    placeholder="Décrivez le contenu du chapitre..."
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Partie latérale : paramètres */}
          <div className="w-full lg:w-96 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="position">Position dans le Cours</Label>
                  <Input
                    type="number"
                    id="position"
                    name="position"
                    min={1}
                    defaultValue={1}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isPublished"
                    name="isPublished"
                    className="h-4 w-4"
                  />
                  <Label htmlFor="isPublished">Publier immédiatement</Label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isFree"
                    name="isFree"
                    className="h-4 w-4"
                  />
                  <Label htmlFor="isFree">Chapitre gratuit</Label>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" asChild>
                  <Link href={`/scoolgui/admin/virtual-classrooms/${id}/courses/${courseId}`}>
                    Annuler
                  </Link>
                </Button>
                <Button type="submit">
                  <Save className="h-4 w-4 mr-2" />
                  Créer le Chapitre
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
