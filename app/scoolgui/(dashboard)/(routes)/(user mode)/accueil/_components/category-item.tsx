"use client";

import qs from "query-string";
import { cn } from "@/lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { IconType } from "react-icons";

interface CategoryItemProps {
  label: string;
  value?: string;
  icon?: IconType;
  onSelect?: () => void; // 👈 Nouvelle prop pour fermer le menu
}

export const CategoryItem = ({ label, value, icon: Icon, onSelect }: CategoryItemProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategoryId = searchParams.get("categoryId");
  const currentTitle = searchParams.get("title");

  const isSelected = currentCategoryId === value;

  const onClick = () => {
    const url = qs.stringifyUrl({
      url: pathname,
      query: {
        title: currentTitle,
        categoryId: isSelected ? null : value,
      },
    }, { skipNull: true, skipEmptyString: true });

    router.push(url);
    onSelect?.(); // 👈 Fermer le menu si onSelect est fourni
  };

  return (
    <button
      onClick={onClick}
      type="button"
      className={cn(
        "flex items-center gap-x-2 w-full px-4 py-3 border rounded-lg transition-all text-sm shadow-sm",
        "hover:bg-blue-50 hover:text-blue-700 hover:border-blue-400",
        isSelected
          ? "bg-blue-100 border-blue-500 text-blue-900 font-semibold"
          : "border-gray-200 text-gray-700 bg-white"
      )}
    >
      {Icon && <Icon size={22} className="text-blue-500 flex-shrink-0" />}
      <span className="truncate">{label}</span>
    </button>
  );
};
