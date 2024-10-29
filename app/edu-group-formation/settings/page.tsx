import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function FormationPage() {
    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100 px-4 sm:px-6 lg:px-8">
            <Card className=" my-5 w-full max-w-4xl h-auto mx-auto bg-white shadow-lg rounded-lg overflow-hidden">
                <CardHeader className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-blue-500 text-white">
                    <h2 className="text-2xl sm:text-3xl font-bold">Paramétrage du Compte</h2>
                    <p className="text-indigo-200 mt-1">Mettez à jour vos informations personnelles pour une expérience personnalisée.</p>
                </CardHeader>

                <CardContent className="overflow-y-auto px-6 py-4 bg-gray-50">
                    <div className="grid grid-cols-2 md:grid-cols-2 gap-6">
                        {/* Prénom */}
                        <div className="flex flex-col">
                            <label htmlFor="first-name" className="block text-sm font-medium text-gray-700">Prénom</label>
                            <Input id="first-name" placeholder="Votre prénom" className="mt-1 h-12" />
                        </div>

                        {/* Nom */}
                        <div className="flex flex-col">
                            <label htmlFor="last-name" className="block text-sm font-medium text-gray-700">Nom</label>
                            <Input id="last-name" placeholder="Votre nom" className="mt-1 h-12" />
                        </div>

                        {/* Date de naissance */}
                        <div className="flex flex-col">
                            <label htmlFor="dob" className="block text-sm font-medium text-gray-700">Date de Naissance</label>
                            <Input id="dob" type="date" className="mt-1 flex justify-between gap- h-12" />
                        </div>

                        {/* Email */}
                        <div className="flex flex-col">
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                            <Input id="email" type="email" placeholder="email@example.com" className="mt-1 h-12" />
                        </div>

                        {/* Téléphone */}
                        <div className="flex flex-col">
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Téléphone</label>
                            <Input id="phone" type="tel" placeholder="Votre numéro de téléphone" className="mt-1 h-12" />
                        </div>

                        {/* Ville */}
                        <div className="flex flex-col">
                            <label htmlFor="city" className="block text-sm font-medium text-gray-700">Ville</label>
                            <Input id="city" placeholder="Votre ville" className="mt-1 h-12" />
                        </div>

                        {/* École */}
                        <div className="flex flex-col">
                            <label htmlFor="school" className="block text-sm font-medium text-gray-700">École</label>
                            <Input id="school" placeholder="Nom de votre école" className="mt-1 h-12" />
                        </div>

                        {/* Niveau Académique */}
                        <div className="flex flex-col">
                            <label htmlFor="academic-level" className="block text-sm font-medium text-gray-700">Niveau Académique</label>
                            <Input id="academic-level" placeholder="Votre niveau académique (ex : Terminale)" className="mt-1 h-12" />
                        </div>

                        {/* Matières Préférées */}
                        <div className="flex flex-col col-span-2">
                            <label htmlFor="preferred-subjects" className="block text-sm font-medium text-gray-700">Matières Préférées</label>
                            <Input id="preferred-subjects" placeholder="Listez vos matières préférées (ex : Mathématiques, Physique)" className="mt-1 h-12" />
                        </div>

                        {/* Objectifs Académiques */}
                        <div className="flex flex-col col-span-2">
                            <label htmlFor="academic-goals" className="block text-sm font-medium text-gray-700">Objectifs Académiques</label>
                            <textarea 
                                id="academic-goals" 
                                placeholder="Décrivez vos objectifs académiques" 
                                className="mt-1 w-full h-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                            />
                        </div>
                    </div>
                </CardContent>

                <CardFooter className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
                    <Button className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-md transition duration-200 ease-in-out">
                        Sauvegarder les Modifications
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
