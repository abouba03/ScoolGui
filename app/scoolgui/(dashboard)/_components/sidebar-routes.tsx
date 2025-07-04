"use client";

import {
  BarChart,
  ClipboardList,
  Layout,
  LibraryBig,
  List,
  Trophy,
  Settings,
  MessageCircleCodeIcon,
  Info,
  School2,
  School2Icon,
  School,
  Home,
  BookOpen,
  FileText,
  Users,
  CornerDownRight,
  PencilRuler,
} from "lucide-react";

import { SidebarItem } from "./sidebar-item";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { SidebarDropdownItem } from "./SidebarDropdownItem";

// ✅ Typage local
interface RouteItem {
  icon: typeof Home; // LucideIcon
  label: string;
  href?: string;
  subItems?: {
    label: string;
    href: string;
    icon?: typeof Home;
  }[];
}

// ✅ Routes utilisateurs (élèves)
const guestRoutes: RouteItem[] = [
  { icon: Layout, label: "Accueil", href: "/scoolgui/accueil" },
  { icon: LibraryBig, label: "Mes cours", href: "/scoolgui/my-courses" },
  { icon: School, label: "Classe Virtuelle", href: "/scoolgui/classes-virtuelles" },
  // {
  //   icon: School,
  //   label: "Classe Virtuelle",
  //   subItems: [
  //     { label: "Tableau de Bord", href: "/scoolgui/classes-virtuelles/dashboard", icon:CornerDownRight },
  //     { label: "Ma Classe", href: "/scoolgui/classes-virtuelles/", icon: CornerDownRight },
  //     { label: "Mes Cours", href: "/scoolgui/classes-virtuelles/courses", icon:CornerDownRight  },
  //     { label: "Mes Devoirs", href: "/scoolgui/classes-virtuelles/assignments", icon:CornerDownRight  },
  //     { label: "Chat de Classe", href: "/scoolgui/classes-virtuelles/chat", icon:CornerDownRight  },
  //     { label: "Défis et Classement", href: "/scoolgui/classes-virtuelles/challenges", icon:CornerDownRight  },
  //     { label: "Mentor IA", href: "/scoolgui/classes-virtuelles/mentor", icon: CornerDownRight },
  //   ],
  // },
  { icon: Trophy, label: "Tableau de Scores", href: "/scoolgui/ranking" },
  { icon: ClipboardList, label: "Examens", href: "/scoolgui/tests" },
  { icon: MessageCircleCodeIcon, label: "AI ChatBot", href: "/scoolgui/chat" },
  { icon: Info, label: "infos", href: "/scoolgui/infos" },
];

// ✅ Routes pour les enseignants
const teacherRoutes: RouteItem[] = [
  { icon: List, label: "Courses", href: "/scoolgui/teacher/courses" },
  { icon: BarChart, label: "Analytics", href: "/scoolgui/teacher/analytics" },
  { icon: MessageCircleCodeIcon, label: "AI ChatBot", href: "/scoolgui/chat" },
];

// ✅ Routes pour les admins
const adminRoutes: RouteItem[] = [

  { icon: School, label: "Classe Virtuelle", href: "/scoolgui/admin/virtual-classrooms" },
  { icon: Settings, label: "Examen", href: "/scoolgui/admin/exams" },
  { icon: PencilRuler, label: "Corrections examens", href: "/scoolgui/admin/corrections" },
  { icon: BarChart, label: "Analytics", href: "/scoolgui/admin/analytics" },
];

// ✅ Composant principal
export const SidebarRoutes = () => {
  const pathname = usePathname();
  const { user } = useUser();

  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const isAdmin = userEmail === process.env.NEXT_PUBLIC_ADMIN_EMAIL;

  const isTeacherPage = pathname?.includes("/scoolgui/teacher");
  const isAdminPage = pathname?.includes("/scoolgui/admin");

  let routes = [...guestRoutes];
  if (isTeacherPage) {
    routes = [...teacherRoutes];
  } else if (isAdminPage && isAdmin) {
    routes = [...adminRoutes];
  }

  return (
    <div className="flex flex-col w-full">
      {routes.map((route) => {
        if (route.subItems) {
          return (
            <SidebarDropdownItem
              key={route.label}
              icon={route.icon}
              label={route.label}
              subItems={route.subItems}
            />
          );
        }

        return (
          <SidebarItem
            key={route.href}
            icon={route.icon}
            label={route.label}
            href={route.href!}
          />
        );
      })}
    </div>
  );
};
