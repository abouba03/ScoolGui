"use client"

import { BarChart, ClipboardList, Compass, Layout, LibraryBig, List, Medal, Trophy } from "lucide-react"
import { SidebarItem } from "./sidebar-item";
import { usePathname } from "next/navigation";


const guestRoutes = [
    {
        icon: Layout,
        label: "Accueil",
        href:"/scoolgui/accueil"
    },
    {
        icon: LibraryBig,
        label: "Mes cours",
        href:"/scoolgui/my-courses"
    },
    {
        icon: Trophy,
        label: "Tableau de Scores",
        href:"/scoolgui/ranking"
    },
    {
        icon: ClipboardList,
        label: "Tests",
        href:"/scoolgui/tests"
    }
];


const teacherRoutes = [
    {
        icon: List,
        label: "Courses",
        href:"/scoolgui/teacher/courses"
    },
    {
        icon: BarChart,
        label: "Analytics",
        href:"/scoolgui/teacher/analytics"
    }
]

export const SidebarRoutes = () => {
    const pathname = usePathname();

    const isTeacherPage = pathname?.includes("/scoolgui/teacher")

    const routes = isTeacherPage ? teacherRoutes : guestRoutes;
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
    )
}