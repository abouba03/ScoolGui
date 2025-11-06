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
  Pencil,
} from "lucide-react";
import Image from "next/image";
import prisma from "@/lib/prisma";


import { ClasseSidebarItem } from "./classe-sidebar-item"; // <-- Utilise le bon composant
import { Logo } from "@/app/scoolgui/(dashboard)/_components/logo";
import ClasseSidebarFooter from "./classe-sidebar-footer";
import { SheetClose } from "@/components/ui/sheet";
import { X } from "lucide-react";

export async function VirtualClassSidebar({ classroomId, mobile = false }: { classroomId: string, mobile?: boolean }) {
  // fetch classroom name from DB (server-side)
  let classroomName = "Classe virtuelle";
  try {
    const classroom = await prisma.virtualClassroom.findUnique({ where: { id: classroomId }, select: { name: true } });
    if (classroom?.name) classroomName = classroom.name;
  } catch (e) {
    // ignore; fallback to default name
    console.error("Failed to load classroom name", e);
  }
  // Pass only serializable data (icon name strings) from the server component
  const sidebarItems = [
    { label: "Tableau de Bord", href: `/classes-virtuelles/${classroomId}/dashboard`, icon: "Home" },
    { label: "Mes Cours", href: `/classes-virtuelles/${classroomId}/courses`, icon: "BookOpen" },
    { label: "Exercices", href: `/classes-virtuelles/${classroomId}/exercices`, icon: "Pencil" }, // <-- AJOUT ICI
    { label: "Mes Devoirs", href: `/classes-virtuelles/${classroomId}/assignments`, icon: "FileText" },
    { label: "Chat de Classe", href: `/classes-virtuelles/${classroomId}/chat`, icon: "MessageSquare" },
    { label: "Défis et Classement", href: `/classes-virtuelles/${classroomId}/challenges`, icon: "Trophy" },
    { label: "Mentor IA", href: `/classes-virtuelles/${classroomId}/mentor`, icon: "HelpCircle" },
  ];

  return (
    <aside className="h-full  dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 flex flex-col px-0 shadow-lg">
      
      <div className="flex flex-col h-full">
        {/* Header: logo and optional close control (visible in mobile sheet) */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div>
              <div className="text-sm font-semibold">{classroomName}</div>
              <div className="text-xs text-muted-foreground">Navigation</div>
            </div>
          </div>
  
        </div>

        <nav className="flex flex-col border  gap-0 overflow-y-auto">
          {sidebarItems.map((item) => {
            const elem = (
              <ClasseSidebarItem key={item.href} label={item.label} href={item.href} iconName={item.icon} mobile={mobile} />
            );

            return mobile ? <SheetClose asChild key={item.href}>{elem}</SheetClose> : elem;
          })}
        </nav>
      </div>
      <div className="mt-auto">
        <ClasseSidebarFooter />
      </div>
    </aside>
  );
}

// Et exporte bien la version qui prend classroomId en props
export const ClasseSidebar = ({ classroomId }: { classroomId: string }) => {
  return <VirtualClassSidebar classroomId={classroomId} />;
};