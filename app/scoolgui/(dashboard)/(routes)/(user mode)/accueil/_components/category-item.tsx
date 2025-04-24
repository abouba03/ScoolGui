"use client";

import qs from "query-string";
import { cn } from "@/lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { IconType } from "react-icons";

interface CategoryItemProps {
  label: string;
  value?: string;
  icon?: IconType;
  onSelect?: () => void;
}

export const CategoryItem = ({
  label,
  value,
  icon: Icon,
  onSelect,
}: CategoryItemProps) => {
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
    onSelect?.();
  };

  return (
    <button
      onClick={onClick}
      type="button"
      className={cn(
        "flex items-center gap-x-2 w-full px-4 py-3 border rounded-lg text-sm transition-all shadow-sm",
        "hover:bg-accent hover:text-accent-foreground hover:border-primary",
        isSelected
          ? "bg-primary/10 border-primary text-primary font-semibold"
          : "border-border bg-card text-card-foreground"
      )}
    >
      {Icon && <Icon size={22} className="text-primary flex-shrink-0" />}
      <span className="truncate">{label}</span>
    </button>
  );
};