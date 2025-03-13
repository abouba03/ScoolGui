// C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(teacher mode)\teacher\courses\page.tsx
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { DataTable } from "./_components/data-table";
import { columns } from "./_components/columns";
import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

const CoursesPage = async () => {
    const { userId } = auth();

    if (!userId) {
        return redirect("/scoolgui")

    }
    const courses = await prisma.course.findMany({
        where: {
            clerkId: userId,
        },
        orderBy: {
            createAt: "desc"
        },
    })


    return (    
        <div className="p-6">
            <DataTable columns={columns} data={courses} />
           
        </div>
     );
}
 
export default CoursesPage;