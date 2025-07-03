"use client";

import { NavbarRoutes } from "@/components/navbar-routes";
import { ClasseMobileSidebar } from "./classe-mobile-sidebar";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Settings, Shield, User, TrophyIcon, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";

export const ClasseNavbar = () => {
  const router = useRouter();
  const { user } = useUser();

  const isAdmin = user?.publicMetadata?.role === "admin";
  const isAdminPage = false;
  const userId = user?.id;

  const handleSignOut = () => {
    router.push("/scoolgui/login");
  };

  return (
    <div className="fixed top-0 left-0 z-50 w-full h-16 px-4 border-b bg-secondary shadow-sm backdrop-blur-sm flex items-center justify-between">
      <ClasseMobileSidebar />
    
      <div className="flex items-center gap-x-4 ml-auto">
        <Button>
          <Link href={"/scoolgui/accueil"}>
            Quitter la classe virtuelle
          </Link>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center">
            <Settings className="h-6 w-6 hover:opacity-50 transition" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="mt-4 text-sm w-52 rounded-md shadow-lg bg-primary/10 backdrop-blur-md"
          >
            <DropdownMenuLabel>Paramètres</DropdownMenuLabel>
            <DropdownMenuSeparator />

            {/* Admin */}
            {isAdmin && !isAdminPage && (
              <DropdownMenuItem
                className="flex gap-2 items-center cursor-pointer hover:bg-secondary"
                onClick={() => router.push("/scoolgui/admin/exams")}
              >
                <Shield className="w-4 h-4" />
                Admin Dashboard
              </DropdownMenuItem>
            )}

            {/* Profil */}
            <DropdownMenuItem
              className="flex gap-2 items-center cursor-pointer hover:bg-secondary"
              onClick={() => router.push("/scoolgui/profile")}
            >
              <User className="w-4 h-4" />
              Mon Profil
            </DropdownMenuItem>

            <DropdownMenuItem
              className="flex gap-2 items-center cursor-pointer hover:bg-secondary"
              onClick={() => {
                if (userId) router.push(`/scoolgui/profile/${userId}`);
              }}
            >
              <TrophyIcon className="w-4 h-4" />
              Mes Scores
            </DropdownMenuItem>

            {/* Déconnexion */}
            <DropdownMenuItem
              onClick={handleSignOut}
              className="flex gap-2 items-center text-red-500 cursor-pointer hover:bg-secondary"
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <ModeToggle />
      </div>
    </div>
  );
};
