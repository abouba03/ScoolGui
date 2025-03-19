"use client";

import * as z from "zod";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ImageIcon, Pencil, PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";  
import Image from "next/image";
import { FileUpload } from "@/components/file-upload";

interface ImageFormProps {
    initialData: { img: string | null }; // Accepte une image (string) ou null
    examId: string;
};

const formSchema = z.object({
    imageUrl: z.string().min(1, {
        message: "L'image est requise",
    }),
});

export const ImageForm = ({ initialData, examId }: ImageFormProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [currentImage, setCurrentImage] = useState(initialData.img); // Gérer l'état local pour l'image

    const toggleEdit = () => setIsEditing((current) => !current);
    const router = useRouter();

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            // Envoi de l'image mise à jour à l'API
            await axios.patch(`/api/examens/${examId}`, {
                img: values.imageUrl,  // Envoi de l'URL de l'image
            });

            // Mise à jour de l'image dans l'état local pour que le visuel se mette à jour instantanément
            setCurrentImage(values.imageUrl);

            toast.success("Image mise à jour");
            toggleEdit();
            // Vous pouvez aussi rafraîchir la page pour synchroniser avec d'autres changements
            // router.refresh();
        } catch (error) {
            toast.error("Quelque chose n'a pas fonctionné");
        }
    };

    useEffect(() => {
        setCurrentImage(initialData.img);
      }, [initialData.img]);
      

    return (
        <div className="mt-6 border bg-primary/10 rounded-md p-4">
            <div className="font-medium flex items-center justify-between">
                {`L'image de l'examen`}
                <Button onClick={toggleEdit} variant="ghost">
                    {isEditing && (
                        <> Annuler</>
                    )}
                    {!isEditing && !currentImage && (
                        <>
                            <PlusCircle className="h-4 w-4 mr-2" />
                            Ajouter une image
                        </>
                    )}
                    {!isEditing && currentImage && (
                        <>
                            <Pencil className="h-4 w-4 mr-2" />
                            Modifier
                        </>
                    )}
                </Button>
            </div>
            {!isEditing && (
                !currentImage ? (
                    <div className="flex items-center justify-center h-60 bg-slate-200 rounded-md">
                        <ImageIcon className="h-10 w-10 text-slate-500 " />
                    </div>
                ) : (
                    <div className="relative aspect-video mt-2">
                        <Image 
                            alt="Image de l'examen"
                            fill
                            className="object-cover rounded-md"
                            src={currentImage}  // Utilise l'état local pour l'image
                        />
                    </div>
                )
            )}
            {isEditing && (
                <div className="mt-4">
                    <FileUpload 
                        endpoint="examImage"  // L'endpoint mis à jour
                        onChange={(url) => {
                            if (url) {
                                onSubmit({ imageUrl: url });  // Soumettre l'URL de l'image
                            }
                        }}
                    />
                    <div className="text-xs text-muted-foreground mt-4">
                        Format 16:9 recommandé
                    </div>
                </div>  
            )}
        </div>
    );
};
