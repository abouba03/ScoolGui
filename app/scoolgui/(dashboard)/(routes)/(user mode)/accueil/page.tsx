import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { getCourses } from "@/actions/get-courses";
import { CoursesList } from "@/components/courses-list";
import { SearchInput } from "@/components/search-input";
import { Categories } from "./_components/categories";
import { ClassSelect } from "./_components/class-select";
import { Banner } from "@/components/banner";

interface AcceuilPageProps {
    searchParams: {
        title?: string;
        categoryId?: string;
        classId?: string;
    };
}

const Acceuil = async ({ searchParams }: AcceuilPageProps) => {
    const { userId } = auth();

    if (!userId) {
        return redirect("/");
    }

    // Chargement des données en parallèle
    const [categories, classes, courses] = await Promise.all([
        prisma.category.findMany({
            orderBy: { name: "asc" },
        }),
        prisma.classe.findMany({
            orderBy: { nom: "asc" },
        }),
        getCourses({
            clerkId: userId,
            ...searchParams,
        }),
    ]);

    // Statistiques pour affichage
    const activeFilters = [
        searchParams.title && "Recherche",
        searchParams.categoryId && "Catégorie",
        searchParams.classId && "Classe",
    ].filter(Boolean);

    return (
        <div className="space-y-6 p-4">
            {/* En-tête avec statistiques */}
            <header className="space-y-2">
                <h1 className="text-2xl font-bold">Cours disponibles</h1>
                {activeFilters.length > 0 && (
                    <p className="text-sm text-muted-foreground">
                        Filtres actifs : {activeFilters.join(", ")}
                    </p>
                )}
            </header>

            {/* Barre de filtres responsive */}
            <div className="flex flex-col  md:flex-row md:items-center md:justify-between">
                <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="flex gap-2">
                        <Categories items={categories} />
                        <ClassSelect classes={classes} />
                    </div>
                    <div className="flex-1">
                        <SearchInput />
                    </div>

                </div>

                {courses.length > 0 && (
                    <span className="p-2 text-sm text-muted-foreground">
                        {courses.length} cours trouvés
                    </span>
                )}
            </div>

            {/* Résultats */}
            {courses.length > 0 ? (
                <CoursesList items={courses} />
            ) : (
                <Banner
                    variant="warning"
                    label="Aucun cours trouvé avec ces critères de recherche"
                />
            )}
        </div>
    );
};

export default Acceuil;