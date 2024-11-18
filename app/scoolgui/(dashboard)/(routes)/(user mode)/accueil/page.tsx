import { prisma } from "@/lib/db";
import { Categories } from "./_components/categories";
import { SearchInput } from "@/components/search-input";
import { getCourses } from "@/actions/get-courses";
import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { CoursesList } from "@/components/courses-list";

interface AcceuilPageProps {
    searchParams: {
        title: string;
        categoryId: string;
    }
};

const Acceuil = async ({
    searchParams
}: AcceuilPageProps) => {

    const {userId} = auth();

    if (!userId){
        return redirect("/");
    }

    const categories = await prisma.category.findMany({
        orderBy: {
            name: "asc"
        }
    });

    const courses = await getCourses({
        clerkId: userId,
        ...searchParams,

    })

    return ( 
        <>
            <div className="px-6 pt-6 md:hidden md:mb-0 block">
                <SearchInput />
            </div>
            <div className="p-6 space-y-4">
                <Categories 
                    items={categories}
                />
                <CoursesList items={courses} />
            </div>
        </>
     );
}
 
export default Acceuil;