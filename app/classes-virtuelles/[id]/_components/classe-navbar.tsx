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
import { Logo } from "@/app/scoolgui/(dashboard)/_components/logo";
import { VirtualClassNotificationCenter } from "./notification-center";

import type { NotificationItem } from "./notification-center";

interface ClasseNavbarProps {
  userId?: string;
  classroomId: string;
  classroomName: string;
  notifications?: NotificationItem[];
}

export const ClasseNavbar = ({ userId, classroomId, classroomName, notifications = [] }: ClasseNavbarProps) => {
  const router = useRouter();
  const { user } = useUser();

  const isAdmin = user?.publicMetadata?.role === "admin";
  const isAdminPage = false;

  const handleSignOut = () => {
    router.push("/scoolgui/login");
  };

  return (
    <header className="h-full border-b border-slate-200/80 bg-white/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)] backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <div className="relative mx-auto flex h-full max-w-[1600px] items-center justify-between px-3 sm:px-4 lg:px-6">
        <div className="flex w-32 items-center justify-start md:w-48">
          <div className="md:hidden">
            <ClasseMobileSidebar classroomId={classroomId} classroomName={classroomName} />
          </div>
        </div>

        <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3">
          <Link href="/scoolgui/accueil" className="flex items-center rounded-full border border-slate-200/80 bg-white/80 p-1 shadow-sm transition hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900/80">
            <div className="scale-[0.6]">
              <Logo />
            </div>
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
          <VirtualClassNotificationCenter notifications={notifications} />
          <div className="rounded-xl border border-slate-200/80 bg-white/80 p-1 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/80">
            <NavbarRoutes userId={userId} />
          </div>
        </div>
      </div>
    </header>
  );
};
