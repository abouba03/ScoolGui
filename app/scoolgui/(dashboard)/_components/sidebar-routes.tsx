"use client";

import { BarChart, ClipboardList, Layout, LibraryBig, List, Medal, Trophy, Settings } from "lucide-react";
import { SidebarItem } from "./sidebar-item";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";

// Routes pour les différents rôles
const guestRoutes = [
  { icon: Layout, label: "Accueil", href: "/scoolgui/accueil" },
  { icon: LibraryBig, label: "Mes cours", href: "/scoolgui/my-courses" },
  { icon: Trophy, label: "Tableau de Scores", href: "/scoolgui/ranking" },
  { icon: ClipboardList, label: "Tests", href: "/scoolgui/tests" },
];

const teacherRoutes = [
  { icon: List, label: "Courses", href: "/scoolgui/teacher/courses" },
  { icon: BarChart, label: "Analytics", href: "/scoolgui/teacher/analytics" },
];

const adminRoutes = [
  { icon: Settings, label: "Examen Dashboard", href: "/scoolgui/admin/examen" },
  { icon: Settings, label: "Program Dashboard", href: "/scoolgui/admin/program" },
];

export const SidebarRoutes = () => {
  const pathname = usePathname();
  const { user } = useUser();

  // Vérifiez si l'utilisateur est Admin
  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const isAdmin = userEmail === process.env.NEXT_PUBLIC_ADMIN_EMAIL;

  // Logique pour déterminer le rôle
  const isTeacherPage = pathname?.includes("/scoolgui/teacher");
  const isAdminPage = pathname?.includes("/scoolgui/admin");

  // Affichez les routes en fonction du rôle et de la page
  let routes = [...guestRoutes];
  if (isTeacherPage) {
    routes = [...teacherRoutes];
  } else if (isAdminPage && isAdmin) {
    routes = [...adminRoutes];
  }

  return (
    <div className="flex flex-col w-full">
      {routes.map((route) => (
        <SidebarItem
          key={route.href}
          icon={route.icon}
          label={route.label}
          href={route.href}
        />
      ))}
    </div>
  );
};
