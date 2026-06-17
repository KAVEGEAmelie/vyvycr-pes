import type { CartItem } from "./cart";
import { formatPrice } from "./utils";

interface BuildMessageInput {
  numero: string;
  items: CartItem[];
  client: { nom: string; telephone: string; adresse: string };
  zone: { nom: string; prix: number };
  sousTotal: number;
  total: number;
  commentaire?: string;
}

/**
 * Compose un message WhatsApp lisible avec le récap complet de la commande.
 * Format pensé pour être copiable et utilisable directement par la propriétaire.
 */
export function buildWhatsAppMessage({
  numero,
  items,
  client,
  zone,
  sousTotal,
  total,
  commentaire,
}: BuildMessageInput): string {
  const lines: string[] = [];

  lines.push(`🥞 *Nouvelle commande ${numero}*`);
  lines.push("");
  lines.push(`*Client* : ${client.nom}`);
  lines.push(`*Tél*    : ${client.telephone}`);
  lines.push(`*Adresse* : ${client.adresse}`);
  lines.push(`*Zone*   : ${zone.nom}`);
  lines.push("");
  lines.push("*Commande :*");

  for (const item of items) {
    const itemTotal = (item.prixUnitaire + item.toppings.reduce((s, t) => s + t.prix, 0)) * item.quantite;
    lines.push(`• ${item.quantite} × ${item.nom} — ${formatPrice(itemTotal)}`);
    if (item.toppings.length > 0) {
      const toppings = item.toppings.map((t) => t.nom).join(", ");
      lines.push(`    + ${toppings}`);
    }
    if (item.commentaire) {
      lines.push(`    💬 ${item.commentaire}`);
    }
  }

  lines.push("");
  lines.push(`Sous-total : ${formatPrice(sousTotal)}`);
  lines.push(`Livraison  : ${formatPrice(zone.prix)}`);
  lines.push(`*TOTAL : ${formatPrice(total)}*`);

  if (commentaire) {
    lines.push("");
    lines.push(`📝 Note : ${commentaire}`);
  }

  return lines.join("\n");
}

/**
 * Construit l'URL wa.me avec le message pré-encodé.
 * Le numéro doit être au format international SANS le +.
 */
export function buildWhatsAppLink(phoneNumber: string, message: string): string {
  return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
}
