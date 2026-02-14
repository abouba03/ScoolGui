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

interface ClasseNavbarProps {
  userId?: string;
  classroomId: string;
  classroomName: string;
}

export const ClasseNavbar = ({ userId, classroomId, classroomName }: ClasseNavbarProps) => {
  const router = useRouter();
  const { user } = useUser();

  const isAdmin = user?.publicMetadata?.role === "admin";
  const isAdminPage = false;

  const handleSignOut = () => {
    router.push("/scoolgui/login");
  };

  return (
    <div className="fixed top-0 left-0 z-50 w-full h-16 px-4 border-b bg-secondary/90 backdrop-blur-sm shadow-sm">
      {/* left: hamburger or placeholder to keep center aligned */}
      <div className="absolute left-4 top-0 h-16 flex items-center w-48">
        <div className="md:hidden">
          <ClasseMobileSidebar classroomId={classroomId} classroomName={classroomName} />
        </div>
      </div>

      {/* center: logo + title */}
      <div className="absolute left-1/2 top-0 transform -translate-x-1/2 h-16 flex items-center gap-3">
        <Link href="/scoolgui/accueil" className="flex items-center gap-3">
          <div className="">
            <Logo />
          </div>
        </Link>
      </div>

      {/* right: controls */}
      <div className="absolute right-4 top-0 h-16 flex items-center gap-x-4">
        <div className="flex items-center gap-x-3">
          <NavbarRoutes userId={userId} />
        </div>
      </div>
    </div>
  );
};
