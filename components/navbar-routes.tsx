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

export const NavbarRoutes = () => {
  const pathname = usePathname();
  const { signOut } = useAuth(); // Utilisez useAuth pour accéder à signOut
  const router = useRouter(); // Initialisez useRouter

  const isTeacherPage = pathname?.startsWith("/edu-group-formation/teacher");
  const isCoursePage = pathname?.includes("/courses");
  const isSearchPage = pathname === "/search";

  const handleSignOut = async () => {
    await signOut(); // Déconnexion de Clerk
    router.push("/"); // Redirection vers la page d'accueil après déconnexion
  };

  return (
    <>
      <div className="flex gap-x-2 ml-auto items-center">
        {isTeacherPage || isCoursePage ? (
          <Link href="/edu-group-formation/accueil">
            <Button size="sm" variant="ghost">
              <LogOut className="h-4 w-4 mr-2" />
              Exit
            </Button>
          </Link>
        ) : (
          <Link href="/edu-group-formation/teacher/courses">
            <Button size="sm" variant="ghost">
              Teacher mode
            </Button>
          </Link>
        )}
        <div>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center">
              <Settings className="h-6 w-6 hover:text-green-500 transition" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="m-2 bg-gray-800 rounded-md shadow-lg">
              <DropdownMenuLabel className="text-gray-300 text-center">Parametres</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <Link href="/edu-group-formation/profile">
                <DropdownMenuItem className="flex gap-1 text-gray-200 hover:bg-gray-700 rounded-md p-2">
                  <User className="w-4" />
                  Mon Profile
                </DropdownMenuItem>
              </Link>
              <DropdownMenuItem
                onClick={handleSignOut} // Utilisez la nouvelle fonction pour la déconnexion
                className="flex gap-1 text-red-500 hover:bg-red-600 rounded-md p-2"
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
