'use client';

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button"; // Assurez-vous d'avoir un composant Button
import { Edit, User, Phone, MapPin, School, Calendar } from "lucide-react"; // Importez les icônes de lucide-react

interface User {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    city: string;
    school: string;
    academicLevel: string;
    dateOfBirth: Date | null; // Date ou null
}

export default function UserProfile() {
    const [user, setUser] = useState<User | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const response = await fetch("/api/settings"); // Remplacez par votre endpoint
                const data = await response.json();

                if (!data.success) {
                    throw new Error(data.error);
                }

                setUser(data.user);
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
        // Redirigez vers la page d'édition
        window.location.href = "/scoolgui/profile/settings"; // Remplacez par la page d'édition appropriée
    };

    if (error) return <div>Error: {error}</div>;
    if (!user) return <div>Loading...</div>;

    return (
        <div className="flex justify-center items-center h-screen">
             <div className="bg-primary/10 shadow-lg rounded-lg p-6 w-full max-w-md">
                <h1 className="text-2xl font-bold mb-4">User Profile</h1>
                <div className="flex items-center mb-2">
                    <User className="h-5 w-5 mr-2 text-gray-600" />
                    <p>{user.firstName} {user.lastName}</p>
                </div>
                <div className="flex items-center mb-2">
                    <Phone className="h-5 w-5 mr-2 text-gray-600" />
                    <p>{user.phone || "Phone non spécifiée"}</p>
                </div>
                <div className="flex items-center mb-2">
                    <MapPin className="h-5 w-5 mr-2 text-gray-600" />
                    <p>{user.city || "City non spécifiée"}</p>
                </div>
                <div className="flex items-center mb-2">
                    <School className="h-5 w-5 mr-2 text-gray-600" />
                    <p>{user.school || "School non spécifiée"}</p>
                </div>
                <div className="flex items-center mb-2">
                    <Calendar className="h-5 w-5 mr-2 text-gray-600" />
                    <p>{user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : "Date non spécifiée"}</p>
                </div>
                <Button onClick={handleEdit} className="mt-4 w-full" variant="outline">
                    <Edit className="h-5 w-5 mr-2" />
                    Modifier les informations
                </Button>
            </div>
        </div>
    );
}
