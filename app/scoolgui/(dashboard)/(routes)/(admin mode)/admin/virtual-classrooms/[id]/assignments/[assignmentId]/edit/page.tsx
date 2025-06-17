import { prisma } from '@/lib/db';
import { checkAdminAccess, getCurrentUser } from '@/lib/utils/auth';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { revalidatePath } from 'next/cache';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft } from 'lucide-react';
import AttachmentUploader from '@/components/AttachmentUploader';

interface PageProps {
  params: {
    classroomId: string;
    assignmentId: string;
  };
}

export default async function EditAssignmentPage({ params }: PageProps) {
  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

  const assignment = await prisma.assignment.findUnique({
    where: { id: params.assignmentId },
  });

  if (!assignment) return notFound();

  async function handleSubmit(formData: FormData) {
    'use server';

    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const dueDateStr = formData.get('dueDate') as string;
    const dueDate = dueDateStr ? new Date(dueDateStr) : null;
    const attachmentRaw = formData.get('attachments') as string | null;

    if (!title || !description || !dueDate || isNaN(dueDate.getTime())) {
      throw new Error('Champs obligatoires invalides.');
    }

    await prisma.assignment.update({
      where: { id: params.assignmentId },
      data: {
        title,
        description,
        dueDate,
        attachments: attachmentRaw || null,
        updatedAt: new Date(),
      },
    });

    revalidatePath(`/scoolgui/admin/virtual-classrooms/${params.classroomId}/assignments/${params.assignmentId}`);
    redirect(`/scoolgui/admin/virtual-classrooms/${params.classroomId}/assignments/${params.assignmentId}`);
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center gap-4">
          <Link href={`/scoolgui/admin/virtual-classrooms/${params.classroomId}/assignments`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Modifier le Devoir</h1>
            <p className="text-muted-foreground">
              Modifiez les informations du devoir existant
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl">
        <Card>
          <form action={handleSubmit}>
            <CardHeader>
              <CardTitle>Formulaire de Modification</CardTitle>
              <CardDescription>
                Mettez à jour les champs nécessaires puis cliquez sur Enregistrer.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Titre</Label>
                <Input id="title" name="title" defaultValue={assignment.title} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={assignment.description || ''}
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Pièce jointe</Label>
                <AttachmentUploader
                  name="attachments"
                  defaultValue={assignment.attachments || ''}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueDate">Date Limite</Label>
                <Input
                  id="dueDate"
                  name="dueDate"
                  type="datetime-local"
                  defaultValue={new Date(assignment.dueDate).toISOString().slice(0, 16)}
                  required
                />
              </div>
            </CardContent>

            <CardFooter className="flex justify-between">
              <Button variant="outline" asChild>
                <Link href={`/scoolgui/admin/virtual-classrooms/${params.classroomId}/assignments/${params.assignmentId}`}>
                  Annuler
                </Link>
              </Button>
              <Button type="submit">Enregistrer</Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
