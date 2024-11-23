"use client";

import { SignedOut, SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation"; // Importez useRouter
import { LogOut, Pencil, Settings, User } from "lucide-react";
import Link from "next/link";

// Menu configuration
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";
import { ModeToggle } from "./mode-toggle";

export const NavbarRoutes = () => {
  const pathname = usePathname();
  const { signOut } = useAuth(); // Utilisez useAuth pour accéder à signOut
  const router = useRouter(); // Initialisez useRouter

  const isTeacherPage = pathname?.startsWith("/scoolgui/teacher");
  const isCoursePage = pathname?.includes("/courses");
  const isSearchPage = pathname === "/search";

  const handleSignOut = async () => {
    await signOut(); // Déconnexion de Clerk
    router.push("/"); // Redirection vers la page d'accueil après déconnexion
  };

  return (
    <>
      <div className=" flex gap-x-2 ml-auto items-center z-50">
        {isTeacherPage || isCoursePage ? (
          <Link href="/scoolgui/accueil">
            <Button size="sm" variant="ghost">
              <LogOut className="h-4 w-4 mr-2" />
              Sortir
            </Button>
          </Link>
        ) : (
          <Link href="/scoolgui/teacher/courses">
            <Button size="sm" variant="ghost">
            Mode Professeur
            </Button>
          </Link>
        )}
        <div>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center">
              <Settings className="h-6 w-6 transition" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="mt-4 text-center bg-secondary rounded-md shadow-lg">
              <DropdownMenuLabel className="cursor-pointer hover:opacity-75">
                Parametres
              </DropdownMenuLabel>

              <DropdownMenuSeparator className="bg-primary" />

              <DropdownMenuItem
                className="flex gap-1 rounded-md p-2 cursor-pointer hover:opacity-75"
                onClick={() => router.push('/scoolgui/profile')}
              >
                <User className="w-4" />
                Mon Profile
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={handleSignOut} // Utilisez la nouvelle fonction pour la déconnexion
                className="flex gap-1 text-red-500 rounded-md p-2 cursor-pointer hover:opacity-75"
              >
                <LogOut className="w-4" />
                Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </>
  );
};
