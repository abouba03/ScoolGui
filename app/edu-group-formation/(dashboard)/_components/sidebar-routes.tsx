"use client"

import { BarChart, ClipboardList, Compass, Layout, LibraryBig, List, Medal, Trophy } from "lucide-react"
import { SidebarItem } from "./sidebar-item";
import { usePathname } from "next/navigation";


const guestRoutes = [
    {
        icon: Layout,
        label: "Accueil",
        href:"/edu-group-formation/accueil"
    },
    {
        icon: LibraryBig,
        label: "Mes cours",
        href:"/edu-group-formation/my-courses"
    },
    {
        icon: Trophy,
        label: "Tableau de Scores",
        href:"/edu-group-formation/ranking"
    },
    {
        icon: ClipboardList,
        label: "Tests",
        href:"/edu-group-formation/tests"
    }
];


const teacherRoutes = [
    {
        icon: List,
        label: "Courses",
        href:"/edu-group-formation/teacher/courses"
    },
    {
        icon: BarChart,
        label: "Analytics",
        href:"/edu-group-formation/teacher/analytics"
    }
]

export const SidebarRoutes = () => {
    const pathname = usePathname();

    const isTeacherPage = pathname?.includes("/edu-group-formation/teacher")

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