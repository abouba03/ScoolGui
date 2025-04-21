//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\profile\page.tsx

"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Edit, User, Phone, MapPin, School, Calendar } from "lucide-react";
import Image from "next/image";

interface UserProfileData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  school: string;
  academicLevel: string;
  dateOfBirth: Date | null;
  image: string | null; 
}

export default function UserProfile() {
  const { user } = useUser();
  const [userData, setUserData] = useState<UserProfileData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/settings");
        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error);
        }

        setUserData(data.user);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Une erreur inconnue s'est produite.");
        }
      }
    };

    fetchUserData();
  }, []);

  const handleEdit = () => {
    window.location.href = "/scoolgui/profile/settings";
  };

  if (error) return <div className="text-red-500 text-center mt-6">❌ Erreur : {error}</div>;
  if (!userData) return <div className="text-primary text-center mt-6">⏳ Chargement du profil...</div>;

  return (
    <div className="flex justify-center items-center min-h-screen bg-primary/10 px-4">
      <div className="bg-primary/10 shadow-lg rounded-lg overflow-hidden w-full max-w-lg text-center">
        {/* Bannière */}
        <div className="relative h-32 bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center">
          {userData?.image ? (
            <Image
              src={userData.image}
              alt="Avatar"
              width={96}
              height={96}
              className="rounded-full border-4 border-primary/10 absolute -bottom-12"
            />
          ) : (
            <div className="w-24 h-24 bg-red rounded-full flex items-center justify-center border-4 border-primary/10 absolute -bottom-12">
              <User className="text-red w-10 h-10" />
            </div>
          )}
        </div>

        <div className="px-6 py-8">
          {/* Informations utilisateur */}
          <h1 className="text-2xl font-bold text-primary mt-12">{userData.firstName} {userData.lastName}</h1>
          <p className="text-primary">{userData.email}</p>

          <div className="mt-6 space-y-3 text-gray-700 text-left text-primary">
            <div className="flex items-center"><Phone className="h-5 w-5 mr-2" /><span>{userData.phone || "Non renseigné"}</span></div>
            <div className="flex items-center"><MapPin className="h-5 w-5 mr-2" /><span>{userData.city || "Non renseigné"}</span></div>
            <div className="flex items-center"><School className="h-5 w-5 mr-2" /><span>{userData.school || "Non renseigné"}</span></div>
            <div className="flex items-center"><Calendar className="h-5 w-5 mr-2" /><span>{userData.dateOfBirth ? new Date(userData.dateOfBirth).toLocaleDateString() : "Date non spécifiée"}</span></div>
          </div>

          {/* Bouton de modification */}
          <Button onClick={handleEdit} className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center">
            <Edit className="h-5 w-5 mr-2" />
            Modifier les informations
          </Button>
        </div>
      </div>
    </div>
  );
}
