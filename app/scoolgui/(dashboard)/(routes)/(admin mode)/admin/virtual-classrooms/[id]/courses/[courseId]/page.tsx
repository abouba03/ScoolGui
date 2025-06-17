//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(admin mode)\admin\virtual-classrooms\[id]\courses\[courseId]\page.tsx
import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import Link from "next/link";
import {
    ArrowLeft,
    Video,
    FileText,
    Presentation,
    Plus,
    GripVertical,
    Trash2,
    Upload,
    Clock,
    CheckCircle,
    Edit,
    Save,
    ChevronDown,
    ChevronUp
} from "lucide-react";
import { redirect } from "next/navigation";
import { updateCourse } from "@/lib/actions/course";
import ChapterListCard from "./_components/ChapiterListCard";
import CourseFormCard from "./_components/CourseFormCard";

interface PageProps {
    params: {
        id: string;
        courseId: string;
    };
}

export default async function VirtualCoursePage({ params }: PageProps) {
    const { id, courseId } = params;

    await checkAdminAccess();

    const user = await getCurrentUser();
    if (!user) return null;

    // Get course details
    const course = await prisma.virtualCourse.findUnique({
        where: { id: courseId, classroomId: id },
        include: {
            chapters: {
                orderBy: { position: "asc" },
            },
        },
    });


    if (!course) {
        redirect(`/admin/virtual-classrooms/${id}`);
    }

    return (
        <div className="p-6">
            <div className="mb-6">
                <div className="flex flex-col gap-4">
                    <Link href={`/scoolgui/admin/virtual-classrooms/${id}`}>
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Retour à la Classe
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold">Modifier le Cours</h1>
                        <p className="text-muted-foreground">
                            Gérez les détails et le contenu du cours
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <CourseFormCard
                        id={id}
                        course={{
                            id: course.id,
                            title: course.title,
                            description: course.description,
                            order: course.order,
                            isPublished: course.isPublished,
                        }}
                    />

                    <ChapterListCard
                        chapters={course.chapters}
                        courseId={courseId}
                        classroomId={id}
                    />

                </div>

                <div>
                    <Card>
                        <CardHeader>
                            <CardTitle>Progression</CardTitle>
                            <CardDescription>État d'avancement du cours</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {/* Infos de base */}
                                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                        <CheckCircle className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-medium">Informations de Base</p>
                                        <p className="text-sm text-muted-foreground">
                                            {course.title && course.description
                                                ? "Titre et description renseignés"
                                                : "Informations manquantes"}
                                        </p>
                                    </div>
                                </div>

                                {/* Nombre de chapitres */}
                                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                        <Video className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-medium">Contenu du Cours</p>
                                        <p className="text-sm text-muted-foreground">
                                            {course.chapters.length} chapitre{course.chapters.length !== 1 ? "s" : ""} ajoutés
                                        </p>
                                    </div>
                                </div>

                                {/* Ressources (ex : nombre total de sections ou contenus dans les chapitres) */}
                                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                        <FileText className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-medium">Contenus multimédias</p>
                                        <p className="text-sm text-muted-foreground">
                                            {
                                                course.chapters.filter(
                                                    (ch) =>
                                                        (ch.description && ch.description.length > 0) ||
                                                        ch.displayType === "SLIDES" ||
                                                        ch.displayType === "VIDEO"
                                                ).length
                                            }{" "}
                                            chapitre{course.chapters.length !== 1 ? "s" : ""} avec contenu ajouté
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}