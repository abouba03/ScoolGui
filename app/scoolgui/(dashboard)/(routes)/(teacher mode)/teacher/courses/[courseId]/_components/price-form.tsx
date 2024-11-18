// C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(teacher mode)\teacher\courses\[courseId]\_components\price-form.tsx
"use client"
import * as z from "zod";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Course } from "@prisma/client";
import { formatPrice } from "@/lib/format";


interface PriceFormProps {
    initialData: Course
    courseId: string;
};

const formShema = z.object({
    price: z.coerce.number(),
});

export const PriceForm = ({initialData, courseId}: PriceFormProps) => {

    const [isEditing, setIsEditing] = useState(false);

    const toggleEdit = () => setIsEditing((current) => !current);
    const router = useRouter();

    const form = useForm<z.infer<typeof formShema>>({
        resolver: zodResolver(formShema),
        defaultValues: {
            price: initialData?.price || undefined,
        },
    });

    const { isSubmitting, isValid } = form.formState;

    const onSubmit = async (values: z.infer<typeof formShema>) => {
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
        <div className="mt-6 border bg-slate-100 rounded-md p-4">
            <div className="font-medium flex items-center justify-between">
                Prix du cours
                <Button onClick={toggleEdit} variant="ghost">
                    {isEditing ? (
                        <> Annuler</>
                    ) :
                    (
                        <>
                            <Pencil className="h-4 w-4 mr-2" />
                        Modifier
                        </>
                    )}
                </Button>
            </div>
            {!isEditing &&(
                <p className={cn(
                    "text-sm mt-2",
                    !initialData.price && "text-slate-500 italic"
                )}>
                    {initialData.price 
                        ? formatPrice(initialData.price)
                        : "Aucun prix"
                    }
                </p>
            )}
            {isEditing && (
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                        <FormField
                            control={form.control}
                            name="price"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            disabled={isSubmitting}
                                            placeholder="Fixez un prix pour votre cours"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage/>
                                </FormItem>
                            )}
                        >
                        </FormField> 
                    
                        <div className="flex items-cenetr gap-x-2">
                            <Button
                                disabled={!isValid || isSubmitting}
                                type="submit"
                            >
                                Enregistrer
                            </Button>
                        </div>
                    </form>
                </Form>
            )}
        </div>
    )
}