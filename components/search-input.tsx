"use client";

import { useState, useEffect } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import qs from "query-string";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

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
  }, [debouncedValue, pathname, router, searchParams]);

  useEffect(() => {
    const currentTitle = searchParams.get("title");
    if (currentTitle) setValue(currentTitle);
  }, [searchParams]);

  return (
    <div className="">
      <Input
        className={cn(
          "pl-10 rounded-md transition shadow-sm",
          "bg-primary/10 backdrop-blur-md border border-border",
          "text-foreground placeholder:text-muted-foreground"
        )}
        placeholder="Rechercher un cours..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </div>
  );
};
