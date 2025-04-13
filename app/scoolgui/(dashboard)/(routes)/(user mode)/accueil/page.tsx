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

    const { userId } = auth();

    if (!userId) {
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

            <div className="p-2 space-y-4">
                <div className="flex md:flex-wrap gap-1 justify-center">
                <Categories
                    items={categories}
                />
                    <SearchInput />
                </div>
                <CoursesList items={courses} />
            </div>
        </>
    );
}

export default Acceuil;