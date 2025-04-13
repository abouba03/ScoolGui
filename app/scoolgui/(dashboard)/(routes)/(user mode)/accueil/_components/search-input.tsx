"use client";

import { useState, useEffect } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import qs from "query-string";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export const SearchInput = () => {
  const [value, setValue] = useState("");
  const debouncedValue = useDebounce(value, 500);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const currentCategoryId = searchParams.get("categoryId");

    const url = qs.stringifyUrl(
      {
        url: pathname,
        query: {
          title: debouncedValue,
          categoryId: currentCategoryId || undefined,
        },
      },
      { skipNull: true, skipEmptyString: true }
    );

    router.push(url);
  }, [debouncedValue, pathname, router, searchParams]); // ✅ Fix : ajout des dépendances

  useEffect(() => {
    const currentTitle = searchParams.get("title");
    if (currentTitle) setValue(currentTitle);
  }, [searchParams]); // ✅ Fix ici aussi

  return (
    <div className="relative w-full max-w-sm">
      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        className="pl-8 rounded-md"
        placeholder="Rechercher un cours..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </div>
  );
};
