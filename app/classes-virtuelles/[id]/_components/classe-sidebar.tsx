import prisma from "@/lib/prisma";
import { ClasseSidebarItem } from "./classe-sidebar-item";
import ClasseSidebarFooter from "./classe-sidebar-footer";

export async function VirtualClassSidebar({ classroomId, mobile = false }: { classroomId: string, mobile?: boolean }) {
  // fetch classroom name from DB (server-side)
  let classroomName = "Classe virtuelle";
  try {
    const classroom = await prisma.virtualClassroom.findUnique({ 
      where: { id: classroomId }, 
      select: { name: true } 
    });
    if (classroom?.name) classroomName = classroom.name;
  } catch (e) {
    console.error("Failed to load classroom name", e);
  }

  const sidebarGroups: {
    label: string;
    items: Array<{
      label: string;
      href: string;
      icon: string;
      exactMatch?: boolean;
      matchSubpaths?: string[];
    }>;
  }[] = [
    {
      label: "Apprendre",
      items: [
        { label: "Tableau de bord", href: `/classes-virtuelles/${classroomId}/dashboard`, icon: "Home" },
        { label: "Mes cours", href: `/classes-virtuelles/${classroomId}/courses`, icon: "BookOpen" },
        { label: "Mon plan d’étude", href: `/classes-virtuelles/${classroomId}/mentor/plan`, icon: "CalendarDays" },
        { label: "Exercices", href: `/classes-virtuelles/${classroomId}/exercices`, icon: "Pencil" },
      ],
    },
    {
      label: "Évaluer",
      items: [
        { label: "Mes devoirs", href: `/classes-virtuelles/${classroomId}/assignments`, icon: "FileText" },
        { label: "Défis et classement", href: `/classes-virtuelles/${classroomId}/challenges`, icon: "Trophy" },
      ],
    },
    {
      label: "Mon accompagnement",
      items: [
        { label: "Mentor IA", href: `/classes-virtuelles/${classroomId}/mentor`, icon: "HelpCircle", exactMatch: true, matchSubpaths: ["discussions"] },
      ],
    },
    {
      label: "Communiquer",
      items: [
        { label: "Chat de classe", href: `/classes-virtuelles/${classroomId}/chat`, icon: "MessageSquare" },
      ],
    },
  ];

  return (
    <aside className="flex h-full flex-col border-r border-slate-200/80 bg-white/80 shadow-[12px_0_35px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 border-b border-slate-200/80 px-3 py-2.5 dark:border-zinc-800/80">
          <div className="rounded-xl border border-slate-200/80 bg-slate-100 p-2.5 dark:border-zinc-700 dark:bg-zinc-900">
            <div className="mb-1 flex items-center gap-2">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Classe</span>
            </div>
            <div className="truncate text-base font-semibold text-slate-900 dark:text-white">{classroomName}</div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Navigation active</div>
          </div>
        </div>

        <nav className="min-h-0 flex-1 space-y-3 overflow-y-auto px-2.5 py-2.5">
          {sidebarGroups.map((group) => (
            <section key={group.label} aria-labelledby={`sidebar-${group.label}`}>
              <h2 id={`sidebar-${group.label}`} className="mb-1 px-2 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-zinc-500">
                {group.label}
              </h2>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <ClasseSidebarItem
                    key={item.href}
                    label={item.label}
                    href={item.href}
                    iconName={item.icon}
                    exactMatch={item.exactMatch}
                    matchSubpaths={item.matchSubpaths}
                    mobile={mobile}
                  />
                ))}
              </div>
            </section>
          ))}
        </nav>
      </div>
      <div className="shrink-0 border-t border-slate-200/80 px-2 py-2 dark:border-zinc-800/80">
        <ClasseSidebarFooter />
      </div>
    </aside>
  );
}