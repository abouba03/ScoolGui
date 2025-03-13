// C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(teacher mode)\teacher\create\page.tsx
"use client"

import * as z from "zod";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form"
import { useRouter } from "next/navigation";


import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import toast from "react-hot-toast";


const formShema = z.object({
    title: z.string().min(1, {
        message: "Le titre est obligatoire",
    }),
});

const CreatePage = () => {
    const Router = useRouter();

    const form = useForm<z.infer<typeof formShema>>({
        resolver: zodResolver(formShema),
        defaultValues: {
            title: ""
        },
    });

    const { isSubmitting, isValid } = form.formState;

    const onSubmit = async (values: z.infer<typeof formShema>) => {
        try {
            const response = await axios.post("/api/courses", values);
            Router.push(`courses/${response.data.id}`);
            toast.success("Course created");
        } catch {
            toast.error("Quelque chose n'a pas fonctionné");
        }
    }


    return (
        <div className=" max-w-5xl mx auto flex md:items-center md:justify-center h-full p-6">
            <div>
                <h1 className="text-2xl">
                    Nommez votre cours
                </h1>
                <p className="text-sm text-slate-600">
                    Quel nom voulez-vous donner à votre cours ? Ne vous inquiétez pas, vous pourrez le changer plus tard.                </p>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 mt-8">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        Titre du Cours
                                    </FormLabel>
                                    <FormControl>
                                        <Input disabled={isSubmitting} placeholder="par exemple « Développement web avancé »." {...field} />
                                    </FormControl>
                                    <FormDescription>
                                    {`Qu'allez-vous enseigner dans ce cours ?`}
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex items-center gap-x-2">
                            <Link href="/scoolgui/teacher/courses">
                                <Button type="button" variant="ghost">
                                    Annuler
                                </Button>
                            </Link>
                            <Button type="submit" disabled={!isValid || isSubmitting}>
                                Continuer
                            </Button>
                        </div>
                    </form>
                </Form>
            </div>
        </div>
    );
}

export default CreatePage;