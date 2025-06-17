import { Home, Users, Laptop, BookOpen, School, FileText, MessageSquare, Trophy, HelpCircle, Settings } from "lucide-react";
import { NavItem } from "@/lib/types";

export function getAdminSidebarItems(): NavItem[] {
  return [
    {
      title: "Tableau de Bord",
      href: "/admin",
      icon: <Home className="h-5 w-5" />,
    },
    {
      title: "Classes Virtuelles",
      href: "/admin/virtual-classrooms",
      icon: <Laptop className="h-5 w-5" />,
      subItems: [
        {
          title: "Toutes les Classes",
          href: "/admin/virtual-classrooms",
        },
        {
          title: "Créer une Classe",
          href: "/admin/virtual-classrooms/create",
        }
      ]
    },
    {
      title: "Cours",
      href: "/admin/courses",
      icon: <BookOpen className="h-5 w-5" />,
      subItems: [
        {
          title: "Tous les Cours",
          href: "/admin/courses",
        },
        {
          title: "Créer un Cours",
          href: "/admin/courses/create",
        }
      ]
    },
    {
      title: "Devoirs",
      href: "/admin/assignments",
      icon: <FileText className="h-5 w-5" />,
      subItems: [
        {
          title: "Tous les Devoirs",
          href: "/admin/assignments",
        },
        {
          title: "Créer un Devoir",
          href: "/admin/assignments/create",
        }
      ]
    },
    {
      title: "Utilisateurs",
      href: "/admin/users",
      icon: <Users className="h-5 w-5" />,
      subItems: [
        {
          title: "Étudiants",
          href: "/admin/users/students",
        },
        {
          title: "Administrateurs",
          href: "/admin/users/admins",
        }
      ]
    }
  ];
}

export function getUserSidebarItems(): NavItem[] {
  return [
    {
      title: "Tableau de Bord",
      href: "/user",
      icon: <Home className="h-5 w-5" />,
    },
    {
      title: "Ma Classe",
      href: "/user/virtual-classrooms",
      icon: <Laptop className="h-5 w-5" />,
    },
    {
      title: "Mes Cours",
      href: "/user/courses",
      icon: <BookOpen className="h-5 w-5" />,
    },
    {
      title: "Mes Devoirs",
      href: "/user/assignments",
      icon: <FileText className="h-5 w-5" />,
    },
    {
      title: "Chat de Classe",
      href: "/user/chat",
      icon: <MessageSquare className="h-5 w-5" />,
    },
    {
      title: "Défis et Classement",
      href: "/user/challenges",
      icon: <Trophy className="h-5 w-5" />,
    },
    {
      title: "Mentor IA",
      href: "/user/mentor",
      icon: <HelpCircle className="h-5 w-5" />,
    },
    
  ];
}