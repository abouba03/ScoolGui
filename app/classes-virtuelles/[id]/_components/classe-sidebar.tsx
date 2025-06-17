import { auth } from "@clerk/nextjs";
import { Chapter, Course, UserProgress, Quiz } from "@prisma/client";
import { redirect } from "next/navigation";
import {
  Home,
  Laptop,
  BookOpen,
  FileText,
  MessageSquare,
  Trophy,
  HelpCircle,
} from "lucide-react";

import { ClasseSidebarItem } from "./classe-sidebar-item"; // <-- Utilise le bon composant

export function VirtualClassSidebar({ classroomId }: { classroomId: string }) {
  const sidebarItems = [
    { label: "Tableau de Bord", href: `/classes-virtuelles/${classroomId}/dashboard`, icon: <Home className="h-5 w-5" /> },
    { label: "Mes Cours", href: `/classes-virtuelles/${classroomId}/courses`, icon: <BookOpen className="h-5 w-5" /> },
    { label: "Mes Devoirs", href: `/classes-virtuelles/${classroomId}/assignments`, icon: <FileText className="h-5 w-5" /> },
    { label: "Chat de Classe", href: `/classes-virtuelles/${classroomId}/chat`, icon: <MessageSquare className="h-5 w-5" /> },
    { label: "Défis et Classement", href: `/classes-virtuelles/${classroomId}/challenges`, icon: <Trophy className="h-5 w-5" /> },
    { label: "Mentor IA", href: `/classes-virtuelles/${classroomId}/mentor`, icon: <HelpCircle className="h-5 w-5" /> },
  ];

  return (
    <aside className="h-full w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 flex flex-col py-8 px-4 shadow-lg">
      <div className="mb-8 flex items-center gap-2 px-2">
        <Laptop className="h-7 w-7 text-blue-700" />
        <span className="text-xl font-bold text-blue-700 tracking-tight">Classe Virtuelle</span>
      </div>
      <nav className="flex flex-col gap-2">
        {sidebarItems.map((item) => (
          <ClasseSidebarItem key={item.href} {...item} />
        ))}
      </nav>
      <div className="mt-auto pt-8 text-xs text-zinc-400 text-center">
        © {new Date().getFullYear()} ScoolGui
      </div>
    </aside>
  );
}

// Et exporte bien la version qui prend classroomId en props
export const ClasseSidebar = ({ classroomId }: { classroomId: string }) => {
  return <VirtualClassSidebar classroomId={classroomId} />;
};