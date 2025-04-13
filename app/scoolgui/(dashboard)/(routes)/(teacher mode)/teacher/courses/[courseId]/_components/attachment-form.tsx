"use client";

import * as z from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { File, Loader2, PlusCircle, X } from "lucide-react";
import { Attachment, Course } from "@prisma/client";
import axios from "axios";
import { CloudinaryFileUpload } from "@/components/cloudinary-file-upload";

interface AttachmentFormProps {
    initialData: Course & { attachments: Attachment[] };
    courseId: string;
}

const formSchema = z.object({
    url: z.string().min(1),
});

export const AttachmentForm = ({
    initialData,
    courseId,
}: AttachmentFormProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const router = useRouter();

    const toggleEdit = () => setIsEditing((current) => !current);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            await axios.post(`/api/courses/${courseId}/attachments`, values);
            toast.success("Fichier ajouté");
            toggleEdit();
            router.refresh();
        } catch {
            toast.error("Une erreur est survenue");
        }
    };

    const onDelete = async (id: string) => {
        try {
            setDeletingId(id);
            await axios.delete(`/api/courses/${courseId}/attachments/${id}`);
            toast.success("Pièce jointe supprimée");
            router.refresh();
        } catch {
            toast.error("Erreur lors de la suppression");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="mt-6 border bg-primary/10 rounded-md p-4">
            <div className="font-medium flex items-center justify-between">
                Pièces jointes au cours
                <Button onClick={toggleEdit} variant="ghost">
                    {isEditing ? (
                        <>Annuler</>
                    ) : (
                        <>
                            <PlusCircle className="h-4 w-4 mr-2" />
                            Ajouter un fichier
                        </>
                    )}
                </Button>
            </div>

            {!isEditing && (
                <>
                    {initialData.attachments.length === 0 && (
                        <p className="text-sm mt-2 text-slate-500 italic">
                            Pas encore de pièce jointe
                        </p>
                    )}
                    {initialData.attachments.length > 0 && (
                        <div className="space-y-2 mt-4">
                            {initialData.attachments.map((attachment) => (
                                <div
                                    key={attachment.id}
                                    className="flex items-center p-3 w-full bg-primary/10 border text-sky-700 rounded-md"
                                >
                                    <File className="h-4 w-4 mr-2 flex-shrink-0" />
                                    <a
                                        href={attachment.url}
                                        download={attachment.name}
                                        className="text-xs underline hover:text-blue-700 truncate max-w-[80%]"
                                    >
                                        Télécharger le fichier
                                    </a>

                                    {deletingId === attachment.id ? (
                                        <Loader2 className="h-4 w-4 animate-spin ml-2" />
                                    ) : (
                                        <Button
                                            onClick={() => onDelete(attachment.id)}
                                            className="ml-auto hover:opacity-75 transition"
                                            variant="ghost"
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            {isEditing && (
                <div className="mt-4">
                    <CloudinaryFileUpload
                        onChange={(url, name) => {
                            if (url) {
                                onSubmit({ url });
                            }
                        }}
                    />
                    <div className="text-xs text-muted-foreground mt-4">
                        Ajoutez tout ce dont vos étudiants pourraient avoir besoin pour
                        terminer le cours.
                    </div>
                </div>
            )}
        </div>
    );
};
