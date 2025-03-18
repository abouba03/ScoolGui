"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useAuth, useUser } from "@clerk/nextjs";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Image from "next/image";
import toast from "react-hot-toast";

// 🎯 Définition du schéma de validation avec `zod`
const schema = z.object({
  firstName: z.string().min(2, "Le prénom est trop court"),
  lastName: z.string().min(2, "Le nom est trop court"),
  email: z.string().email("Email invalide"),
  phone: z.string().optional(),
  city: z.string().optional(),
  school: z.string().optional(),
  academicLevel: z.string(),
  dateOfBirth: z.string().optional(),
});

// 📌 Interface du formulaire
interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  city?: string;
  school?: string;
  academicLevel: string;
  dateOfBirth?: string;
}

export default function SettingPage() {
  const { userId } = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<UserFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      city: "",
      school: "",
      academicLevel: "",
      dateOfBirth: "",
    },
  });

  // Charger les infos de l'utilisateur
  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) return;
      try {
        const res = await fetch(`/api/settings?userId=${userId}`);
        if (res.ok) {
          const { user } = await res.json();
          Object.keys(user).forEach((key) => setValue(key as keyof UserFormData, user[key] || ""));
        }
      } catch (error) {
        console.error("Erreur chargement utilisateur :", error);
      }
    };

    fetchUserData();
  }, [userId, setValue]);

  // Envoi des données
  const onSubmit = async (data: UserFormData) => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Erreur lors de la sauvegarde");
      toast.success("✅ Informations mises à jour avec succès !");
      router.push("/scoolgui/profile");
    } catch (error) {
      toast.error("❌ Erreur de mise à jour");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex justify-center items-center min-h-screen bg-primary/10 px-4">
      <Card className="w-full max-w-2xl mx-auto shadow-lg bg-primary/10 rounded-lg">
        <CardHeader className="bg-primary/10 p-6">
          <h2 className="text-2xl font-bold">🛠️ Paramètres du Compte</h2>
          <p className="text-primary">Mettez à jour vos informations personnelles.</p>
        </CardHeader>

        <CardContent className="p-6 space-y-4">
          {/* Avatar venant de Clerk */}
          <div className="flex flex-col items-center space-y-4">
            <label className="text-sm text-primary">Photo de profil</label>
            <div className="relative w-24 h-24">
              {user?.imageUrl ? (
                <Image src={user.imageUrl} alt="Avatar" width={96} height={96} className="rounded-full" />
              ) : (
                <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-primary">Aucune image</span>
                </div>
              )}
            </div>
            <p className="text-primary text-xs italic">L&apos;avatar est synchronisé avec Clerk</p>
          </div>

          {/* Formulaire */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-primary">Prénom</label>
              <Input {...register("firstName")} placeholder="Votre prénom" className="mt-1" />
              {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
            </div>

            <div>
              <label className="text-sm text-primary">Nom</label>
              <Input {...register("lastName")} placeholder="Votre nom" className="mt-1" />
              {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
            </div>

            <div>
              <label className="text-sm text-primary">Email</label>
              <Input {...register("email")} type="email" placeholder="email@example.com" className="mt-1" />
            </div>

            <div>
              <label className="text-sm text-primary">Téléphone</label>
              <Input {...register("phone")} type="tel" placeholder="Votre numéro" className="mt-1" />
            </div>

            <div>
              <label className="text-sm text-primary">Ville</label>
              <Input {...register("city")} placeholder="Votre ville" className="mt-1" />
            </div>

            <div>
              <label className="text-sm text-primary">École</label>
              <Input {...register("school")} placeholder="Nom de votre école" className="mt-1" />
            </div>

            <div>
              <label className="text-sm text-primary">Niveau Académique</label>
              <Select onValueChange={(value) => setValue("academicLevel", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez un niveau" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="6eme">6ème</SelectItem>
                  <SelectItem value="7eme">7ème</SelectItem>
                  <SelectItem value="8eme">8ème</SelectItem>
                  <SelectItem value="9eme">9ème</SelectItem>
                  <SelectItem value="10eme">10ème</SelectItem>
                  <SelectItem value="11eme_SS">11ème SS</SelectItem>
                  <SelectItem value="11eme_SM">11ème SM</SelectItem>
                  <SelectItem value="11eme_SE">11ème SE</SelectItem>
                  <SelectItem value="12eme_SS">12ème SS</SelectItem>
                  <SelectItem value="12eme_SM">12ème SM</SelectItem>
                  <SelectItem value="12eme_SE">12ème SE</SelectItem>
                  <SelectItem value="Terminal_SS">Terminale SS</SelectItem>
                  <SelectItem value="Terminal_SM">Terminale SM</SelectItem>
                  <SelectItem value="Terminal_SE">Terminale SE</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end p-6 bg-secondary">
          <Button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white">
            {isSubmitting ? "Enregistrement..." : "Sauvegarder"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
