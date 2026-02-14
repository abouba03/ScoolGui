"use client";

import { ClasseSidebarItem } from "./classe-sidebar-item";
import ClasseSidebarFooter from "./classe-sidebar-footer";

interface VirtualClassSidebarClientProps {
  classroomId: string;
  classroomName: string;
  mobile?: boolean;
  onNavigate?: () => void;
}

export function VirtualClassSidebarClient({ 
  classroomId, 
  classroomName, 
  mobile = false,
  onNavigate
}: VirtualClassSidebarClientProps) {
  const sidebarItems = [
    { label: "Tableau de Bord", href: `/classes-virtuelles/${classroomId}/dashboard`, icon: "Home" },
    { label: "Mes Cours", href: `/classes-virtuelles/${classroomId}/courses`, icon: "BookOpen" },
    { label: "Exercices", href: `/classes-virtuelles/${classroomId}/exercices`, icon: "Pencil" },
    { label: "Mes Devoirs", href: `/classes-virtuelles/${classroomId}/assignments`, icon: "FileText" },
    { label: "Chat de Classe", href: `/classes-virtuelles/${classroomId}/chat`, icon: "MessageSquare" },
    { label: "Défis et Classement", href: `/classes-virtuelles/${classroomId}/challenges`, icon: "Trophy" },
    { label: "Mentor IA", href: `/classes-virtuelles/${classroomId}/mentor`, icon: "HelpCircle" },
  ];

  return (
    <aside className="h-full dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 flex flex-col px-0 shadow-lg">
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

        <nav className="flex flex-col border gap-0 overflow-y-auto">
          {sidebarItems.map((item) => (
            <ClasseSidebarItem 
              key={item.href} 
              label={item.label} 
              href={item.href} 
              iconName={item.icon} 
              mobile={mobile}
              onNavigate={onNavigate}
            />
          ))}
        </nav>
      </div>
      <div className="mt-auto">
        <ClasseSidebarFooter />
      </div>
    </aside>
  );
}
