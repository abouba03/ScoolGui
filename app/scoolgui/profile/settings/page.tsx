"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import toast from "react-hot-toast";
import axios from "axios";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  School, 
  Calendar,
  Camera,
  Save,
  ArrowLeft,
  Settings,
  Upload,
  Check,
  Loader2
} from "lucide-react";
import Link from "next/link";

// Schema de validation
const schema = z.object({
  firstName: z.string().min(2, "Le prénom doit contenir au moins 2 caractères"),
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  email: z.string().email("Veuillez entrer un email valide"),
  phone: z.string().optional(),
  city: z.string().optional(),
  school: z.string().optional(),
  academicLevel: z.string().optional(),
  dateOfBirth: z.string().optional(),
  classeId: z.string().min(1, "Veuillez sélectionner une classe"),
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
  const [isLoading, setIsLoading] = useState(true);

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

  // Upload d'image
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
      toast.success("Photo de profil mise à jour !");
    } catch (error) {
      toast.error("Erreur lors de l'upload de l'image");
    } finally {
      setUploading(false);
    }
  };

  // Récupération des données utilisateur
  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) return;
      try {
        setIsLoading(true);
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
          dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : "",
          classeId: user.classeId || "",
        });

        setImageUrl(user.image || null);
      } catch (error) {
        console.error("Erreur chargement utilisateur :", error);
        toast.error("Erreur lors du chargement des données");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, [userId, reset]);

  // Récupération des classes
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await fetch("/api/classes");
        const data = await res.json();
        setClasses(data.classes || []);
      } catch (error) {
        console.error("Erreur chargement classes :", error);
      }
    };
    fetchClasses();
  }, []);

  const onSubmit = async (data: UserFormData) => {
    try {
      const payload = { ...data, image: imageUrl };
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Erreur lors de la sauvegarde");
      
      toast.success("Informations mises à jour avec succès !");
      router.push("/scoolgui/profile");
    } catch (error) {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-gray-600">Chargement de votre profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/scoolgui/profile">
            <Button variant="outline" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour au profil
            </Button>
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Settings className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Paramètres du compte</h1>
              <p className="text-gray-600">Gérez vos informations personnelles et préférences</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Photo de profil */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50">
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5 text-blue-600" />
                Photo de profil
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative">
                  <Avatar className="h-24 w-24 border-4 border-white shadow-lg ring-4 ring-blue-100">
                    <AvatarImage src={imageUrl || undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-2xl font-bold">
                      {`${watch("firstName")?.[0] || ''}${watch("lastName")?.[0] || ''}` || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute  -bottom-2 -right-2">
                    <label
                      htmlFor="avatar-upload"
                      className="flex items-center justify-center w-8 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-full cursor-pointer transition-colors shadow-lg"
                    >
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Camera className="h-4 w-4" />
                      )}
                      <input
                        id="avatar-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>
                  </div>
                </div>
                <div className="text-center sm:text-left">
                  <h3 className="font-semibold text-gray-900 mb-2">Changer votre photo</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    JPG, PNG ou GIF. Taille maximale 2MB.
                  </p>
                  <label
                    htmlFor="avatar-upload-btn"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors cursor-pointer text-sm font-medium"
                  >
                    <Upload className="h-4 w-4" />
                    {uploading ? "Upload en cours..." : "Choisir une image"}
                    <input
                      id="avatar-upload-btn"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Informations personnelles */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-gray-50">
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-gray-600" />
                Informations personnelles
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="flex items-center gap-2 font-medium">
                    <User className="h-4 w-4 text-gray-500" />
                    Prénom *
                  </Label>
                  <Input
                    id="firstName"
                    {...register("firstName")}
                    placeholder="Votre prénom"
                    className={`h-11 ${errors.firstName ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'}`}
                  />
                  {errors.firstName && (
                    <p className="text-red-600 text-sm flex items-center gap-1">
                      <span className="text-red-500">•</span>
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName" className="flex items-center gap-2 font-medium">
                    <User className="h-4 w-4 text-gray-500" />
                    Nom *
                  </Label>
                  <Input
                    id="lastName"
                    {...register("lastName")}
                    placeholder="Votre nom"
                    className={`h-11 ${errors.lastName ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'}`}
                  />
                  {errors.lastName && (
                    <p className="text-red-600 text-sm flex items-center gap-1">
                      <span className="text-red-500">•</span>
                      {errors.lastName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2 font-medium">
                    <Mail className="h-4 w-4 text-gray-500" />
                    Email *
                  </Label>
                  <Input
                    id="email"
                    {...register("email")}
                    placeholder="votre@email.com"
                    type="email"
                    className={`h-11 ${errors.email ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'}`}
                  />
                  {errors.email && (
                    <p className="text-red-600 text-sm flex items-center gap-1">
                      <span className="text-red-500">•</span>
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2 font-medium">
                    <Phone className="h-4 w-4 text-gray-500" />
                    Téléphone
                  </Label>
                  <Input
                    id="phone"
                    {...register("phone")}
                    placeholder="+33 6 12 34 56 78"
                    className="h-11 border-gray-200 focus:border-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth" className="flex items-center gap-2 font-medium">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    Date de naissance
                  </Label>
                  <Input
                    id="dateOfBirth"
                    {...register("dateOfBirth")}
                    type="date"
                    className="h-11 border-gray-200 focus:border-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city" className="flex items-center gap-2 font-medium">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    Ville
                  </Label>
                  <Input
                    id="city"
                    {...register("city")}
                    placeholder="Votre ville"
                    className="h-11 border-gray-200 focus:border-blue-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Informations académiques */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-green-50 to-emerald-50">
              <CardTitle className="flex items-center gap-2">
                <School className="h-5 w-5 text-green-600" />
                Informations académiques
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="school" className="flex items-center gap-2 font-medium">
                    <School className="h-4 w-4 text-gray-500" />
                    École / Établissement
                  </Label>
                  <Input
                    id="school"
                    {...register("school")}
                    placeholder="Nom de votre école"
                    className="h-11 border-gray-200 focus:border-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="academicLevel" className="flex items-center gap-2 font-medium">
                    <User className="h-4 w-4 text-gray-500" />
                    Niveau académique
                  </Label>
                  <Input
                    id="academicLevel"
                    {...register("academicLevel")}
                    placeholder="Ex: Terminale, L1, Master..."
                    className="h-11 border-gray-200 focus:border-blue-500"
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label className="flex items-center gap-2 font-medium">
                    <School className="h-4 w-4 text-gray-500" />
                    Classe *
                  </Label>
                  <Select
                    value={watch("classeId")}
                    onValueChange={(val) => setValue("classeId", val)}
                  >
                    <SelectTrigger className={`h-11 ${errors.classeId ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'}`}>
                      <SelectValue placeholder="Sélectionner votre classe" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((classe) => (
                        <SelectItem key={classe.id} value={classe.id} className="cursor-pointer">
                          {classe.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.classeId && (
                    <p className="text-red-600 text-sm flex items-center gap-1">
                      <span className="text-red-500">•</span>
                      {errors.classeId.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    {classes.length} classe{classes.length > 1 ? 's' : ''} disponible{classes.length > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="sm:w-auto w-full border-gray-300 hover:bg-gray-50"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="sm:w-auto w-full bg-blue-600 hover:bg-blue-700 text-white min-w-[140px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sauvegarde...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Sauvegarder
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Note de bas de page */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-3">
            <div className="p-1 bg-blue-100 rounded-full mt-0.5">
              <Check className="h-3 w-3 text-blue-600" />
            </div>
            <div>
              <h4 className="font-medium text-blue-900 mb-1">Protection de vos données</h4>
              <p className="text-sm text-blue-700">
                Vos informations personnelles sont sécurisées et ne seront jamais partagées avec des tiers sans votre consentement.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
