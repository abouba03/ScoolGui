"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import {
  LogOut,
  Shield,
  Settings,
  User,
  BarChart,
  Home,
  TrophyIcon,
  SunIcon,
  MoonIcon,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "next-themes";

interface NavbarRoutesProps {
  userId?: string;
}

const teacherEmails = ["abouba1703@gmail.com"];

export const NavbarRoutes = ({ userId }: NavbarRoutesProps) => {
  const pathname = usePathname();
  const { signOut } = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const isTeacher = !!teacherEmails.includes(userEmail || "");
  const isAdminPage = pathname?.startsWith("/scoolgui/admin/");
  const isTeacherPage = pathname?.startsWith("/scoolgui/teacher");
  const isAdmin = userEmail === process.env.NEXT_PUBLIC_ADMIN_EMAIL;

  const { setTheme, resolvedTheme } = useTheme();

  return (
    <div className="flex items-center gap-x-3 px-8">


      {/* Settings */}
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center" aria-label="Paramètres">
          <Settings className="h-6 w-6 hover:opacity-60 transition" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="mt-3 text-sm w-56 rounded-md shadow-lg bg-primary/10 backdrop-blur-md">
          <DropdownMenuLabel>Paramètres</DropdownMenuLabel>
          <DropdownMenuSeparator />

          {/* Teacher mode */}
          {!isAdminPage && isTeacher && (
            <DropdownMenuItem
              className="flex gap-2 items-center"
              onClick={() => router.push(isTeacherPage ? "/scoolgui/accueil" : "/scoolgui/teacher/courses")}
            >
              <BarChart className="w-4 h-4" />
              <span className="truncate text-sm">{isTeacherPage ? "Quitter le mode prof" : "Activer le mode prof"}</span>
            </DropdownMenuItem>
          )}

          {/* Admin */}
          {isAdmin && !isAdminPage && (
            <DropdownMenuItem className="flex gap-2 items-center" onClick={() => router.push("/scoolgui/admin/virtual-classrooms")}>
              <Shield className="w-4 h-4" />
              <span className="truncate text-sm">Admin Dashboard</span>
            </DropdownMenuItem>
          )}

          {/* Profile */}
          <DropdownMenuItem className="flex gap-2 items-center" onClick={() => router.push("/scoolgui/profile")}>
            <User className="w-4 h-4" />
            <span className="truncate text-sm">Mon Profil</span>
          </DropdownMenuItem>

          <DropdownMenuItem className="flex gap-2 items-center" onClick={() => { if (userId) router.push(`/scoolgui/profile/${userId}`); }}>
            <TrophyIcon className="w-4 h-4" />
            <span className="truncate text-sm">Mes Scores</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* Theme toggle */}
          <DropdownMenuItem className="flex items-center gap-2" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            {resolvedTheme === "dark" ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
            <span className="truncate text-sm">{resolvedTheme === "dark" ? "Désactiver le mode sombre" : "Activer le mode sombre"}</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={handleSignOut} className="flex gap-2 items-center text-red-500">
            <LogOut className="w-4 h-4" />
            <span className="truncate text-sm">Déconnexion</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};