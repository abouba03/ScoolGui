"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Image from "next/image";
import toast from "react-hot-toast";
import axios from "axios";

// ✅ Schéma
const schema = z.object({
  firstName: z.string().min(2, "Le prénom est trop court"),
  lastName: z.string().min(2, "Le nom est trop court"),
  email: z.string().email("Email invalide"),
  phone: z.string().optional(),
  city: z.string().optional(),
  school: z.string().optional(),
  academicLevel: z.string().optional(),
  dateOfBirth: z.string().optional(),
  classeId: z.string().min(1, "Classe requise"),
});

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  city?: string;
  school?: string;
  academicLevel?: string;
  dateOfBirth?: string;
  classeId: string;
  image?: string;
}

export default function SettingPage() {
  const { userId } = useAuth();
  const router = useRouter();

  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [classes, setClasses] = useState<{ id: string; nom: string }[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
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
      classeId: "",
    },
  });

  // 📸 Upload image
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      const res = await axios.post("/api/upload/profile", formData);
      const url = res.data.url;
      setImageUrl(url);
      toast.success("Image mise à jour !");
    } catch (error) {
      toast.error("Erreur lors de l'upload");
    } finally {
      setUploading(false);
    }
  };

  // 🔄 Récupérer les données utilisateur
  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) return;
      try {
        const res = await fetch(`/api/settings?userId=${userId}`);
        const { user } = await res.json();

        reset({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          email: user.email || "",
          phone: user.phone || "",
          city: user.city || "",
          school: user.school || "",
          academicLevel: user.academicLevel || "",
          dateOfBirth: user.dateOfBirth || "",
          classeId: user.classeId || "",
        });

        setImageUrl(user.image || null);
      } catch (error) {
        console.error("Erreur chargement utilisateur :", error);
      }
    };

    fetchUserData();
  }, [userId, reset]);

  useEffect(() => {
    const fetchClasses = async () => {
      const res = await fetch("/api/classes");
      const data = await res.json();
      setClasses(data.classes);
    };
    fetchClasses();
  }, []);

  const onSubmit = async (data: UserFormData) => {
    try {
      const payload = { ...data };
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Erreur lors de la sauvegarde");
      toast.success("✅ Informations mises à jour !");
      router.push("/scoolgui/profile");
    } catch (error) {
      toast.error("❌ Échec de la mise à jour");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex justify-center items-center min-h-screen px-4 bg-white">
      <Card className="w-full max-w-2xl mx-auto shadow-xl rounded-xl border border-gray-200">
        <CardHeader className="p-6 border-b">
          <h2 className="text-3xl font-semibold text-gray-800">🛠️ Paramètres du Compte</h2>
          <p className="text-gray-500 text-sm mt-1">Mettez à jour vos informations personnelles.</p>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-3">
            <div className="w-24 h-24 relative">
              <Image
                src={imageUrl || "/placeholder-avatar.png"}
                alt="Avatar"
                width={96}
                height={96}
                className="rounded-full object-cover border border-gray-300"
              />
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="text-sm file:bg-blue-600 file:text-white file:px-4 file:py-1 file:rounded-full file:border-none"
            />
            {uploading && <p className="text-sm text-gray-400 italic">Chargement...</p>}
          </div>

          {/* Infos personnelles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Prénom</label>
              <Input {...register("firstName")} placeholder="Votre prénom" />
              {errors.firstName && <p className="text-red-500 text-xs">{errors.firstName.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Nom</label>
              <Input {...register("lastName")} placeholder="Votre nom" />
              {errors.lastName && <p className="text-red-500 text-xs">{errors.lastName.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <Input {...register("email")} placeholder="email@example.com" />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Téléphone</label>
              <Input {...register("phone")} placeholder="Numéro de téléphone" />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Ville</label>
              <Input {...register("city")} placeholder="Votre ville" />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">École</label>
              <Input {...register("school")} placeholder="Nom de votre école" />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-700">Niveau Académique</label>
              {watch("academicLevel") && (
                <p className="text-sm text-gray-500 mb-1">Niveau actuel : <strong>{watch("academicLevel")}</strong></p>
              )}

              <Select
                value={watch("classeId")}
                onValueChange={(val) => setValue("classeId", val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une classe" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((classe) => (
                    <SelectItem key={classe.id} value={classe.id}>
                      {classe.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.classeId && <p className="text-red-500 text-xs">{errors.classeId.message}</p>}
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end p-6 border-t">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isSubmitting ? "Enregistrement..." : "Sauvegarder"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
