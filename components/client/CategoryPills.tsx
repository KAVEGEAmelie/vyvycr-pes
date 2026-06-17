"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  slug: string;
  nom: string;
}

export function CategoryPills({
  categories,
  allLabel = "Tout",
}: {
  categories: Category[];
  allLabel?: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get("cat");

  const buildHref = (slug: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (slug) params.set("cat", slug);
    else params.delete("cat");
    const qs = params.toString();
    return `${pathname}${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="px-4 flex gap-2 overflow-x-auto scrollbar-hide -mx-1 pb-1">
      <Link href={buildHref(null)} className={cn("chip", !active ? "chip-active" : "chip-default")}>
        {allLabel}
      </Link>
      {categories.map((c) => (
        <Link
          key={c.id}
          href={buildHref(c.slug)}
          className={cn("chip whitespace-nowrap", active === c.slug ? "chip-active" : "chip-default")}
        >
          {c.nom}
        </Link>
      ))}
    </div>
  );
}
