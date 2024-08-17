"use client"

import { BarChart, Compass, Layout, List } from "lucide-react"
import { SidebarItem } from "./sidebar-item";
import { usePathname } from "next/navigation";


const guestRoutes = [
    {
        icon: Layout,
        label: "Dashboard",
        href:"/edu-group-formation"
    },
    {
        icon: Compass,
        label: "Browser",
        href:"/edu-group-formation/search"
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