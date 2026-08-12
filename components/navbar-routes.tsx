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
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-white hover:text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-700"
          aria-label="Paramètres"
        >
          <Settings className="h-4 w-4" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="mt-3 w-60 rounded-2xl border border-slate-200 bg-white/95 p-1 shadow-[0_22px_44px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/95">
          <DropdownMenuLabel className="px-2 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            Paramètres
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

          {!isAdminPage && isTeacher && (
            <DropdownMenuItem
              className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm"
              onClick={() => router.push(isTeacherPage ? "/scoolgui/accueil" : "/scoolgui/teacher/courses")}
            >
              <BarChart className="h-4 w-4" />
              <span className="truncate text-sm">{isTeacherPage ? "Quitter le mode prof" : "Activer le mode prof"}</span>
            </DropdownMenuItem>
          )}

          {isAdmin && !isAdminPage && (
            <DropdownMenuItem className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm" onClick={() => router.push("/scoolgui/admin/virtual-classrooms")}>
              <Shield className="h-4 w-4" />
              <span className="truncate text-sm">Admin Dashboard</span>
            </DropdownMenuItem>
          )}

          <DropdownMenuItem className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm" onClick={() => router.push("/scoolgui/profile")}>
            <User className="h-4 w-4" />
            <span className="truncate text-sm">Mon Profil</span>
          </DropdownMenuItem>

          <DropdownMenuItem className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm" onClick={() => { if (userId) router.push(`/scoolgui/profile/${userId}`); }}>
            <TrophyIcon className="h-4 w-4" />
            <span className="truncate text-sm">Mes Scores</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            {resolvedTheme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            <span className="truncate text-sm">{resolvedTheme === "dark" ? "Désactiver le mode sombre" : "Activer le mode sombre"}</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={handleSignOut} className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm text-red-500 focus:text-red-500 dark:text-red-400">
            <LogOut className="h-4 w-4" />
            <span className="truncate text-sm">Déconnexion</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};