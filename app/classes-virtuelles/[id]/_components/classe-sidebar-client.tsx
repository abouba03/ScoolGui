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
    <aside className="flex h-full flex-col border-r border-slate-200/80 bg-white/80 shadow-[12px_0_35px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <div className="flex h-full flex-col">
        <div className="border-b border-slate-200/80 px-4 py-4 dark:border-zinc-800/80">
          <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 via-white to-sky-50/70 p-3 shadow-sm dark:border-zinc-700 dark:from-zinc-900 dark:via-zinc-900 dark:to-sky-950/30">
            <div className="mb-2 flex items-center gap-2">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Classe</span>
            </div>
            <div className="text-base font-semibold text-slate-900 dark:text-white">{classroomName}</div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Navigation active</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-3">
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

        <div className="border-t border-slate-200/80 px-3 py-3 dark:border-zinc-800/80">
          <ClasseSidebarFooter />
        </div>
      </div>
    </aside>
  );
}
