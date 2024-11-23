import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";

import { IconBadge } from "@/components/icon-badge";
import { formatPrice } from "@/lib/format";
import { CourseProgress } from "@/components/course-progress";

interface CourseCardProps {
  id: string;
  title: string;
  imageUrl: string;
  chaptersLength: number;
  price: number;
  progress: number | null;
  category: string;
  isFree: boolean; // Ajout de la propriété isFree
}

export const CourseCard = ({
  id,
  title,
  imageUrl,
  chaptersLength,
  price,
  progress,
  category,
  isFree, // Ajout de isFree dans les props
}: CourseCardProps) => {
  return (
    <Link href={`/courses/${id}`}>
      <div className="group hover:shadow-sm transition overflow-hidden border rounded-lg p-3 h-full">
        {/* Image du cours */}
        <div className="relative  w-full aspect-video rounded-md overflow-hidden z-10">
          <Image fill className="object-cover" alt={title} src={imageUrl} />
        </div>

        {/* Contenu du cours */}
        <div className="flex flex-col pt-2">
          {/* Titre du cours */}
          <div className="text-lg md:text-base font-medium group-hover:text-sky-700 transition line-clamp-2">
            {title}
          </div>

          {/* Catégorie */}
          <p className="text-xs text-muted-foreground">{category}</p>

          {/* Détails des chapitres */}
          <div className="my-3 flex items-center gap-x-2 text-sm md:text-xs">
            <div className="flex items-center gap-x-1 text-slate-500">
              <IconBadge size="sm" icon={BookOpen} />
              <span>
                {chaptersLength} {chaptersLength === 1 ? "Chapter" : "Chapters"}
              </span>
            </div>
          </div>

          {/* Progrès ou prix */}
          {progress !== null ? (
            <CourseProgress
              variant={progress === 100 ? "success" : "default"}
              size="sm"
              value={progress}
            />
          ) : (
            <p className="text-md md:text-sm font-medium text-slate-700">
              {isFree || price === 0 ? "Gratuit" : formatPrice(price)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
};
