import { PrismaClient } from "@prisma/client";
import { defaultLocale, type AppLocale } from "@/i18n/request";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") global.prisma = prisma;

/**
 * Extrait la valeur traduite d'un champ JSONB i18n.
 * Fallback vers le français si la langue demandée est absente.
 *
 *   const nom = pickI18n(product.nomI18n, "en");
 *   // → "Choco-Banana Pancake" (ou "Crêpe Choco-Banane" si EN manquant)
 */
export function pickI18n(
  field: unknown,
  locale: AppLocale = defaultLocale,
): string {
  if (!field || typeof field !== "object") return "";
  const map = field as Record<string, string>;
  return map[locale] || map[defaultLocale] || Object.values(map)[0] || "";
}
