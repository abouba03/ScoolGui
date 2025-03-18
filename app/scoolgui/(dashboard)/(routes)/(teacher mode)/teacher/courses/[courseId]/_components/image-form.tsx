//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(teacher mode)\teacher\courses\[courseId]\_components\image-form.tsx
"use client"

import * as z from "zod";
import axios from "axios";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ImageIcon, Pencil, PlusCircle } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";  
import { Course } from "@prisma/client";
import Image from "next/image";
import { FileUpload } from "@/components/file-upload";


interface ImageFormProps {
    initialData: Course
    courseId: string;
};

const formSchema = z.object({
    imageUrl: z.string().min(1, {
        message: "L'image est requise",
    }),
});

export const ImageForm = ({initialData, courseId}: ImageFormProps) => {

    const [isEditing, setIsEditing] = useState(false);

    const toggleEdit = () => setIsEditing((current) => !current);
    const router = useRouter();


    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try{
            await axios.patch(`/api/courses/${courseId}`, values);
            toast.success("Cours mis à jour");
            toggleEdit();
            router.refresh();
        } catch {
            toast.error("Quelque chose n'a pas fonctionné")
        }
    }

    return (
        <div className="mt-6 border bg-primary/10 rounded-md p-4">
            <div className="font-medium flex items-center justify-between">
                {`L'image du cours`}
                <Button onClick={toggleEdit} variant="ghost">
                    {isEditing && (
                        <> Annuler</>
                    )}
                    {!isEditing && !initialData.imageUrl && (
                        <>
                            <PlusCircle className="h-4 w-4 mr-2" />
                            Ajouter une image
                        </>
                    )}
                    {!isEditing && initialData.imageUrl && (
                        <>
                            <Pencil className="h-4 w-4 mr-2" />
                        Modifier
                        </>
                    )}
                </Button>
            </div>
            {!isEditing &&(
                !initialData.imageUrl ? (
                    <div className="flex items-center justify-center h-60 bg-primary/10 rounded-md">
                        <ImageIcon className="h-10 w-10 text-slate-500 " />
                    </div>
                ) : (
                    <div className="relative aspect-video mt-2">
                        <Image 
                            alt="Upload"
                            fill
                            className="object-cover rounded-md"
                            src={initialData.imageUrl}
                        />
                    </div>
                )
            )}
            {isEditing && (
              <div className="">
                <FileUpload 
                    endpoint="courseImage"
                    onChange={(url) => {
                        if (url) {
                            onSubmit({ imageUrl: url });
                        }
                    }}
                />
                <div className="text-xs text-muted-foreground mt-4">
                Format 16:9 recommandé
                </div>
              </div>  
            )}
        </div>
    )
}