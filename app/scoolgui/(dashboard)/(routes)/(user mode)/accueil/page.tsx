import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { getCourses } from "@/actions/get-courses";
import { CoursesList } from "@/components/courses-list";
import { SearchInput } from "@/components/search-input";
import { Categories } from "./_components/categories";
import { ClassSelect } from "./_components/class-select";
import { Banner } from "@/components/banner";
import { Chatbot } from "@/components/chat-bot";
import { scoolGuiInfo } from "@/components/chat-data-info";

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
  const ApiBot = process.env.NEXT_PUBLIC_CHAT_API_URL;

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

  const activeFilters = [
    searchParams.title && "Recherche",
    searchParams.categoryId && "Catégorie",
    searchParams.classId && "Classe",
  ].filter(Boolean);

  return (
    <div className="space-y-6 p-4 bg-background text-foreground min-h-screen">
      {/* En-tête */}
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Cours disponibles</h1>
        {activeFilters.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Filtres actifs : {activeFilters.join(", ")}
          </p>
        )}
      </header>

      {/* Filtres */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex gap-2 flex-wrap">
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
          label="⚠️ Aucun cours trouvé avec ces critères de recherche"
        />
      )}

      <Chatbot
              apiUrl={ApiBot || ""}
              companyInfo={scoolGuiInfo}
            />
    </div>
    
  );
};

export default Acceuil;