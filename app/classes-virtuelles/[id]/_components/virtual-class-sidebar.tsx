"use client";

import { School, CornerDownRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const sidebarItems = [
  {
    icon: School,
    label: "Classe Virtuelle",
    subItems: [
      { label: "Tableau de Bord", href: "/scoolgui/classes-virtuelles/dashboard", icon: CornerDownRight },
      { label: "Ma Classe", href: "/scoolgui/classes-virtuelles/", icon: CornerDownRight },
      { label: "Mes Cours", href: "/scoolgui/classes-virtuelles/courses", icon: CornerDownRight },
      { label: "Mes Devoirs", href: "/scoolgui/classes-virtuelles/assignments", icon: CornerDownRight },
      { label: "Chat de Classe", href: "/scoolgui/classes-virtuelles/chat", icon: CornerDownRight },
      { label: "Défis et Classement", href: "/scoolgui/classes-virtuelles/challenges", icon: CornerDownRight },
      { label: "Mentor IA", href: "/scoolgui/classes-virtuelles/mentor", icon: CornerDownRight },
    ],
  },
];

export function VirtualClassSidebar() {
  return (
    <aside className="h-full w-64 bg-secondary border-r flex flex-col py-6 px-4">
      {sidebarItems.map((item) => (
        <div key={item.label} className="mb-6">
          <div className="flex items-center gap-2 mb-2 text-lg font-semibold">
            <item.icon className="w-5 h-5" />
            {item.label}
          </div>
          <nav className="flex flex-col gap-1 pl-4">
            {item.subItems.map((sub) => (
              <Link
                key={sub.href}
                href={sub.href}
                className={cn(
                  "flex items-center gap-2 px-2 py-1 rounded hover:bg-blue-100 transition text-sm"
                )}
              >
                <sub.icon className="w-4 h-4" />
                {sub.label}
              </Link>
            ))}
          </nav>
        </div>
      ))}
    </aside>
  );
}