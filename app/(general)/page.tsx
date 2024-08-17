"use client"
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { CirclePlay } from 'lucide-react';
import { Partenair } from "./_components/partenaire";
import { Features } from "./_components/card-features";
import { Menu, X } from 'lucide-react';
import { useRouter } from 'next/navigation';


export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <header className="flex justify-between px-5 py-3 items-center bg-white shadow-md">
        <Image src="/logo.svg" width={100} height={100} alt="EduGroup Logo" />

        <nav className="hidden md:flex items-center gap-10">
          <ul className="flex gap-10 text-gray-700">
            <li><a href="#acceuil">Acceuil</a></li>
            <li><a href="#infos">Infos</a></li>
            <li><a href="#services">Services</a></li>
            <li><a href="#about">About</a></li>
          </ul>
          <Button onClick={() => router.push("/edu-group-formation")}> Mon compte</Button>
        </nav>

        {/* Menu burger for small screens */}
        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden focus:outline-none">
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Dropdown menu for small screens */}
      {isMenuOpen && (
        <nav className="md:hidden bg-white shadow-md">
          <ul className="flex flex-col items-center gap-5 py-5 text-gray-700">
            <li><a href="#acceuil" onClick={() => setIsMenuOpen(false)}>Acceuil</a></li>
            <li><a href="#infos" onClick={() => setIsMenuOpen(false)}>Infos</a></li>
            <li><a href="#services" onClick={() => setIsMenuOpen(false)}>Services</a></li>
            <li><a href="#about" onClick={() => setIsMenuOpen(false)}>About</a></li>
            <Button  onClick={() => router.push("/edu-group-formation")}>Mon compte</Button>
          </ul>
        </nav>
      )}

      <main className="px-10 py-10 bg-gray-100 min-h-screen">
        <div className="flex flex-col lg:flex-row justify-between items-center lg:items-center lg:gap-8 px-5 py-10">
          <div className="lg:w-2/3 xl:w-1/2">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
              Étudier en ligne est désormais beaucoup plus facile
            </h1>
            <p className="mt-4 text-lg text-gray-700">
              EduGroup est une plateforme dynamique qui rend un apprentissage interactif et engageant.
            </p>
            <ul className="mt-4 text-md text-gray-600 space-y-2 list-disc list-inside">
              <li>Accès à des cours diversifiés</li>
              <li>Contenu régulièrement mis à jour</li>
              <li>Support disponible 24/7</li>
              <li>Certifications reconnues</li>
            </ul>

            <div className="mt-6 flex flex-col sm:flex-row gap-4 items-center">
              <Button className="w-full sm:w-auto">Rejoins nous maintenant</Button>
              <div className="flex gap-2 items-center text-blue-500">
                <CirclePlay className="w-6 h-6" />
                <p>Regardez comment ça marche</p>
              </div>
            </div>
          </div>

          <div className="mt-10 lg:mt-0 lg:w-1/3 xl:w-1/2 flex justify-center">
            <Image
              src="/Header-HomePage.png"
              alt="Illustration de la page d'accueil"
              width={500}
              height={400}
              className="rounded-lg shadow-lg"
            />
          </div>
        </div>

        <Partenair />
        <Features />

        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8 lg:gap-16 py-10 px-5">
          <div className="lg:w-1/2 text-center lg:text-left">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 leading-tight">
              Tout ce que vous pouvez faire dans une salle de classe physique <span className="text-green-700">vous pouvez le faire avec EduGroup</span>
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-xl mx-auto lg:mx-0">
              Le logiciel de gestion scolaire de EduGroup aide les écoles traditionnelles et en ligne à gérer la planification, la fréquentation, les paiements et les cours dans un seul système sécurisé.
            </p>
          </div>

          <div className="lg:w-1/2 flex justify-center lg:justify-end mt-8 lg:mt-0">
            <Image
              src="/EduGroup-classRoom.png"
              alt="Illustration d'une salle de classe"
              width={500}
              height={300}
              className="rounded-lg shadow-lg"
            />
          </div>
        </div>

      </main>

      <footer className="bg-gray-800 text-gray-200 py-10">
        <div className="container mx-auto px-5 lg:px-20">
          <div className="flex flex-col lg:flex-row justify-between gap-10">
            <div className="lg:w-1/3">
              <h3 className="text-lg font-bold mb-4">EduGroup</h3>
              <p className="text-sm">
                EduGroup est votre partenaire de confiance pour un apprentissage en ligne, offrant des solutions complètes pour une éducation moderne et interactive.
              </p>
            </div>
            <div className="lg:w-1/3">
              <h3 className="text-lg font-bold mb-4">Liens utiles</h3>
              <ul className="text-sm space-y-2">
                <li><a href="#acceuil" className="hover:text-green-500">Acceuil</a></li>
                <li><a href="#infos" className="hover:text-green-500">Infos</a></li>
                <li><a href="#services" className="hover:text-green-500">Services</a></li>
                <li><a href="#about" className="hover:text-green-500">About</a></li>
              </ul>
            </div>
            <div className="lg:w-1/3">
              <h3 className="text-lg font-bold mb-4">Nous contacter</h3>
              <ul className="text-sm space-y-2">
                <li>Email: support@edugroup.com</li>
                <li>Téléphone: +123 456 789</li>
                <li>Adresse: Conakry, Guinée</li>
              </ul>
            </div>
          </div>
          <div className="text-center mt-10 text-sm">
            <p>&copy; 2024 EduGroup. Tous droits réservés.</p>
          </div>
        </div>
      </footer>

    </>
  );
}
