"use server";

import { revalidatePath } from "next/cache";
import { OrderChannel, OrderStatus, PaymentMode, Locale } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface CreateOrderInput {
  clientRequestId: string;
  client: {
    nom: string;
    telephone: string;
    adresse: string;
  };
  deliveryZoneId: string;
  canal: "WEB" | "WHATSAPP";
  locale: "FR" | "EN";
  commentaire?: string;
  items: Array<{
    productId: string;
    nomSnapshot: string;
    prixSnapshot: number;
    quantite: number;
    commentaire?: string;
    toppings: Array<{
      toppingId: string;
      prixSnapshot: number;
    }>;
  }>;
}

export interface CreateOrderResult {
  ok: true;
  numero: string;
}

export interface CreateOrderError {
  ok: false;
  error: string;
}

/**
 * Crée une commande avec idempotence basée sur clientRequestId.
 * Si une commande existe déjà avec ce clientRequestId, retourne son numéro.
 * Sinon, crée la commande, ses items et leurs garnitures dans une transaction.
 */
export async function createOrder(
  input: CreateOrderInput,
): Promise<CreateOrderResult | CreateOrderError> {
  try {
    // Idempotence : on vérifie d'abord si cette requête a déjà été traitée
    const existing = await prisma.order.findUnique({
      where: { clientRequestId: input.clientRequestId },
      select: { numero: true },
    });
    if (existing) {
      return { ok: true, numero: existing.numero };
    }

    // Récupère la zone pour calculer les frais
    const zone = await prisma.deliveryZone.findUnique({
      where: { id: input.deliveryZoneId },
    });
    if (!zone || !zone.actif) {
      return { ok: false, error: "Zone de livraison invalide" };
    }

    // Calculs serveur (on NE FAIT PAS confiance au total envoyé par le client)
    const sousTotal = input.items.reduce((sum, item) => {
      const toppingsTotal = item.toppings.reduce((s, t) => s + t.prixSnapshot, 0);
      return sum + (item.prixSnapshot + toppingsTotal) * item.quantite;
    }, 0);
    const fraisLivraison = Number(zone.prixLivraison);
    const total = sousTotal + fraisLivraison;

    // Numéro de commande : CMD-YYYY-XXXX (basé sur compteur)
    const count = await prisma.order.count();
    const numero = `CMD-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

    // Création atomique : commande + items + toppings d'items
    const order = await prisma.order.create({
      data: {
        numero,
        nomClient: input.client.nom,
        telephoneClient: input.client.telephone,
        adresseLivraison: input.client.adresse,
        deliveryZoneId: zone.id,
        fraisLivraison,
        sousTotal,
        total,
        statut: OrderStatus.RECUE,
        estPayee: false,
        modePaiement: PaymentMode.ESPECES_LIVRAISON,
        canal: input.canal === "WEB" ? OrderChannel.WEB : OrderChannel.WHATSAPP,
        locale: input.locale === "EN" ? Locale.EN : Locale.FR,
        commentaire: input.commentaire,
        clientRequestId: input.clientRequestId,
        items: {
          create: input.items.map((item) => ({
            productId: item.productId,
            nomSnapshot: item.nomSnapshot,
            prixSnapshot: item.prixSnapshot,
            quantite: item.quantite,
            commentaire: item.commentaire,
            toppings: {
              create: item.toppings.map((t) => ({
                toppingId: t.toppingId,
                prixSnapshot: t.prixSnapshot,
              })),
            },
          })),
        },
      },
    });

    // Revalide le dashboard pour que la nouvelle commande apparaisse en temps réel
    revalidatePath("/dashboard");

    return { ok: true, numero: order.numero };
  } catch (err) {
    console.error("createOrder error:", err);
    return { ok: false, error: "Erreur lors de la création de la commande" };
  }
}
