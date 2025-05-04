"use client";

import { CheckCircle, Lock, PlayCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface CourseSidebarItemProps {
  label: string;
  id: string;
  isCompleted: boolean;
  courseId: string;
  isLocked: boolean;
}

export const CourseSidebarItem = ({
  label,
  id,
  isCompleted,
  courseId,
  isLocked,
}: CourseSidebarItemProps) => {
  const pathname = usePathname();
  const router = useRouter();

  const Icon = isLocked ? Lock : isCompleted ? CheckCircle : PlayCircle;
  const isActive = pathname?.includes(id);

  const onClick = () => {
    if (!isLocked) {
      router.push(`/courses/${courseId}/chapters/${id}`);
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={isLocked}
      type="button"
      className={cn(
        "group w-full text-left flex items-center gap-4 py-1 px-3 rounded-xl transition-all border border-transparent hover:bg-blue-50 dark:hover:bg-blue-900/10",
        isActive && "bg-blue-100 dark:bg-blue-900/20 border-blue-900",
        isLocked && "opacity-50 cursor-not-allowed"
      )}
    >
      {/* Gradient vertical à gauche */}
      <div
        className={cn(
          "w-1 h-10 rounded-full",
          isCompleted
            ? "bg-gradient-to-b from-blue-800 to-emerald-700"
            : isActive
              ? "bg-gradient-to-b from-blue-500 to-green-600"
              : "bg-muted"
        )}
      />

      {/* Icône + Titre */}
      <div className="flex-1 flex items-center gap-3 whitespace-nowrap overflow-hidden text-ellipsis">
        <Icon
          size={20}
          className={cn(
            "shrink-0",
            isCompleted
              ? "text-emerald-700"
              : isActive
                ? "text-blue-700"
                : "text-muted-foreground"
          )}
        />
        <span
          className={cn(
            "text-sm font-medium truncate",
            isCompleted && "line-through text-emerald-800"
          )}
        >
          {label}
        </span>
      </div>

      {/* Badge terminé */}
      {isCompleted && (
        <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold">
          Terminé
        </span>
      )}
    </button>
  );
};
