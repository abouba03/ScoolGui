'use client';

import { useRouter } from 'next/navigation'; // Importez le hook useRouter
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { auth, useAuth } from "@clerk/nextjs";
import { useEffect, useState } from 'react';

export default function SettingPage() {
    const { userId } = useAuth();
    const router = useRouter(); // Initialisez useRouter

    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        city: '',
        school: '',
        academicLevel: '',
        dateOfBirth: '',
    });

    // Charger les informations de l'utilisateur connecté
    useEffect(() => {
        const fetchUserData = async () => {
            const res = await fetch(`/api/settings?userId=${userId}`);
            if (res.ok) {
                const { user } = await res.json();
                setForm({
                    firstName: user.firstName || '',
                    lastName: user.lastName || '',
                    email: user.email || '',
                    phone: user.phone || '',
                    city: user.city || '',
                    school: user.school || '',
                    academicLevel: user.academicLevel || '',
                    dateOfBirth: user.dateOfBirth || '',
                });
            }
        };
        fetchUserData();
    }, [userId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [id]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            if (!res.ok) throw new Error('Erreur lors de la sauvegarde des informations');
            alert('Informations sauvegardées avec succès');
            router.push('/scoolgui/profile'); // Redirection en cas de succès
        } catch (error) {
            console.error(error);
            alert("Erreur lors de la sauvegarde des informations");
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex justify-center items-center min-h-screen bg-gray-100 px-4 sm:px-6 lg:px-8">
            <Card className="my-5 w-full max-w-4xl h-auto mx-auto bg-white shadow-lg rounded-lg overflow-hidden">
                <CardHeader className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-blue-500 text-white">
                    <h2 className="text-2xl sm:text-3xl font-bold">Paramétrage du Compte</h2>
                    <p className="text-indigo-200 mt-1">Mettez à jour vos informations personnelles pour une expérience personnalisée.</p>
                </CardHeader>

                <CardContent className="overflow-y-auto px-6 py-4 bg-gray-50">
                    <div className="grid grid-cols-2 md:grid-cols-2 gap-6">
                        <div className="flex flex-col">
                            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">Prénom</label>
                            <Input id="firstName" value={form.firstName} onChange={handleChange} placeholder="Votre prénom" className="mt-1 h-12" />
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">Nom</label>
                            <Input id="lastName" value={form.lastName} onChange={handleChange} placeholder="Votre nom" className="mt-1 h-12" />
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700">Date de Naissance</label>
                            <Input id="dateOfBirth" value={form.dateOfBirth} onChange={handleChange} type="date" className="mt-1 h-12" />
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                            <Input id="email" value={form.email} onChange={handleChange} type="email" placeholder="email@example.com" className="mt-1 h-12" />
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Téléphone</label>
                            <Input id="phone" value={form.phone} onChange={handleChange} type="tel" placeholder="Votre numéro de téléphone" className="mt-1 h-12" />
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="city" className="block text-sm font-medium text-gray-700">Ville</label>
                            <Input id="city" value={form.city} onChange={handleChange} placeholder="Votre ville" className="mt-1 h-12" />
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="school" className="block text-sm font-medium text-gray-700">École</label>
                            <Input id="school" value={form.school} onChange={handleChange} placeholder="Nom de votre école" className="mt-1 h-12" />
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="academicLevel" className="block text-sm font-medium text-gray-700">Niveau Académique</label>
                            <Input id="academicLevel" value={form.academicLevel} onChange={handleChange} placeholder="Votre niveau académique (ex : Terminale)" className="mt-1 h-12" />
                        </div>
                    </div>
                </CardContent>

                <CardFooter className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
                    <Button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-md transition duration-200 ease-in-out">
                        Sauvegarder les Modifications
                    </Button>
                </CardFooter>
            </Card>
        </form>
    );
}
