import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formate un prix en FCFA avec séparateurs de milliers.
 *   formatPrice(1500) → "1 500 FCFA"
 *   formatPrice(0)    → "Gratuit"
 */
export function formatPrice(amount: number | string, currency = "FCFA"): string {
  const value = typeof amount === "string" ? parseFloat(amount) : amount;
  if (!value || value === 0) return "Gratuit";
  return `${new Intl.NumberFormat("fr-FR").format(value)} ${currency}`;
}

/**
 * Génère un numéro de commande lisible : CMD-2026-0042
 */
export function generateOrderNumber(seq: number, year = new Date().getFullYear()): string {
  return `CMD-${year}-${String(seq).padStart(4, "0")}`;
}

/**
 * Génère un UUID v4 simple côté client (pour idempotence PWA offline).
 * Utilise crypto.randomUUID quand disponible.
 */
export function clientUUID(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
