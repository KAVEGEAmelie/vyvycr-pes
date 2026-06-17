"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useCart } from "@/lib/cart";

export function Header({ nomClient }: { nomClient?: string }) {
  const t = useTranslations("home");
  const tNav = useTranslations("nav");
  const [mounted, setMounted] = useState(false);
  const count = useCart((s) => s.count());

  // Évite l'hydratation mismatch : le compteur ne s'affiche qu'après mount
  useEffect(() => setMounted(true), []);

  return (
    <header className="px-4 pt-3 pb-2 flex justify-between items-start">
      <div>
        <p className="text-xs text-muted">
          {t("greeting")}{nomClient ? `, ${nomClient}` : ""}
        </p>
        <h1 className="text-base font-medium text-chocolate mt-0.5">
          {t("subtitle")}
        </h1>
      </div>

      <Link
        href="/cart"
        aria-label={tNav("cart")}
        className="relative bg-white w-10 h-10 rounded-full flex items-center justify-center
                   shadow-card hover:shadow-soft transition-shadow"
      >
        <ShoppingBag className="w-5 h-5 text-chocolate" strokeWidth={1.8} />
        {mounted && count > 0 && (
          <span className="absolute -top-1 -right-1 bg-coral text-white text-[10px] font-medium
                           w-5 h-5 rounded-full flex items-center justify-center">
            {count}
          </span>
        )}
      </Link>
    </header>
  );
}
