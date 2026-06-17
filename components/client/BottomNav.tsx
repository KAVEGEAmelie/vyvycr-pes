"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Heart, ShoppingBag, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", icon: Home, key: "home" },
  { href: "/favorites", icon: Heart, key: "favorites" },
  { href: "/cart", icon: ShoppingBag, key: "cart" },
  { href: "/account", icon: User, key: "account" },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const t = useTranslations("nav");

  return (
    <nav className="sticky bottom-0 left-0 right-0 bg-white border-t border-cream-300
                    safe-bottom z-40">
      <div className="flex justify-around items-center py-3 px-2 max-w-md mx-auto">
        {items.map(({ href, icon: Icon, key }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-label={t(key as "home" | "cart" | "account")}
              className="flex flex-col items-center"
            >
              <Icon
                className={cn(
                  "w-5 h-5 transition-colors",
                  active ? "text-caramel" : "text-muted",
                )}
                strokeWidth={active ? 2 : 1.6}
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
