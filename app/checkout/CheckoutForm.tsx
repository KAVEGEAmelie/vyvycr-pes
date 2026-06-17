"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCart } from "@/lib/cart";
import { formatPrice, clientUUID } from "@/lib/utils";
import { buildWhatsAppMessage, buildWhatsAppLink } from "@/lib/whatsapp";
import { createOrder } from "./actions";
import { toast } from "sonner";

interface Zone {
  id: string;
  nom: string;
  prix: number;
}

interface Props {
  zones: Zone[];
  locale: "FR" | "EN";
}

export function CheckoutForm({ zones, locale }: Props) {
  const t = useTranslations("checkout");
  const tCart = useTranslations("cart");
  const router = useRouter();
  const items = useCart((s) => s.items);
  const subtotal = useCart((s) => s.subtotal());
  const clearCart = useCart((s) => s.clear);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [adresse, setAdresse] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [zoneId, setZoneId] = useState<string>(zones[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);

  const selectedZone = zones.find((z) => z.id === zoneId);
  const fraisLivraison = selectedZone?.prix ?? 0;
  const total = subtotal + fraisLivraison;

  // UUID stable pendant le cycle de vie de la page (idempotence)
  const requestId = useMemo(() => clientUUID(), []);

  const isValid = nom.trim() && telephone.trim() && adresse.trim() && zoneId;
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

  function buildOrderPayload(canal: "WEB" | "WHATSAPP") {
    return {
      clientRequestId: requestId,
      client: { nom: nom.trim(), telephone: telephone.trim(), adresse: adresse.trim() },
      deliveryZoneId: zoneId,
      canal,
      locale,
      commentaire: commentaire.trim() || undefined,
      items: items.map((item) => ({
        productId: item.productId,
        nomSnapshot: item.nom,
        prixSnapshot: item.prixUnitaire,
        quantite: item.quantite,
        commentaire: item.commentaire,
        toppings: item.toppings.map((tp) => ({
          toppingId: tp.toppingId,
          prixSnapshot: tp.prix,
        })),
      })),
    };
  }

  async function submitWeb() {
    if (!isValid || submitting) return;
    setSubmitting(true);
    const result = await createOrder(buildOrderPayload("WEB"));
    if (!result.ok) {
      toast.error(result.error);
      setSubmitting(false);
      return;
    }
    clearCart();
    router.push(`/order/${result.numero}`);
  }

  async function submitWhatsApp() {
    if (!isValid || submitting || !selectedZone) return;
    setSubmitting(true);

    // 1. On crée d'abord la commande en BDD (pour qu'elle apparaisse au dashboard)
    const result = await createOrder(buildOrderPayload("WHATSAPP"));
    if (!result.ok) {
      toast.error(result.error);
      setSubmitting(false);
      return;
    }

    // 2. On formate le message et on ouvre WhatsApp
    const message = buildWhatsAppMessage({
      numero: result.numero,
      items,
      client: { nom, telephone, adresse },
      zone: selectedZone,
      sousTotal: subtotal,
      total,
      commentaire,
    });
    const link = buildWhatsAppLink(whatsappNumber, message);

    clearCart();
    window.open(link, "_blank");
    router.push(`/order/${result.numero}`);
  }

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className="px-4 py-12 text-center">
        <p className="text-muted text-sm mb-4">Votre panier est vide.</p>
        <button onClick={() => router.push("/")} className="btn-coral">
          Retour au menu
        </button>
      </div>
    );
  }

  return (
    <div className="px-4 pb-8">
      <div className="space-y-3 mb-4">
        <div>
          <label className="text-xs font-medium text-chocolate block mb-1">
            {t("name")}
          </label>
          <input
            type="text"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            className="w-full bg-white rounded-lg px-3 py-2 text-sm text-chocolate
                       border border-cream-300 focus:border-caramel focus:outline-none"
            placeholder="Amélie K."
          />
        </div>

        <div>
          <label className="text-xs font-medium text-chocolate block mb-1">
            {t("phone")}
          </label>
          <input
            type="tel"
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
            className="w-full bg-white rounded-lg px-3 py-2 text-sm text-chocolate
                       border border-cream-300 focus:border-caramel focus:outline-none"
            placeholder="+228 90 00 00 00"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-chocolate block mb-1">
            {t("address")}
          </label>
          <textarea
            value={adresse}
            onChange={(e) => setAdresse(e.target.value)}
            rows={2}
            className="w-full bg-white rounded-lg px-3 py-2 text-sm text-chocolate
                       border border-cream-300 focus:border-caramel focus:outline-none resize-none"
            placeholder={t("addressHint")}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-chocolate block mb-1">
            Zone de livraison
          </label>
          <select
            value={zoneId}
            onChange={(e) => setZoneId(e.target.value)}
            className="w-full bg-white rounded-lg px-3 py-2 text-sm text-chocolate
                       border border-cream-300 focus:border-caramel focus:outline-none"
          >
            {zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.nom} ({formatPrice(z.prix)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-chocolate block mb-1">
            {t("comment")} <span className="text-muted">(optionnel)</span>
          </label>
          <textarea
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            rows={2}
            className="w-full bg-white rounded-lg px-3 py-2 text-sm text-chocolate
                       border border-cream-300 focus:border-caramel focus:outline-none resize-none"
            placeholder="Ex : bien chaud, sonner deux fois..."
          />
        </div>
      </div>

      <div className="bg-white rounded-xl p-3 shadow-card mb-4">
        <div className="flex justify-between text-xs text-muted mb-1">
          <span>{tCart("subtotal")}</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-xs text-muted mb-2">
          <span>{tCart("delivery")}</span>
          <span>{formatPrice(fraisLivraison)}</span>
        </div>
        <div className="flex justify-between text-sm font-medium text-chocolate pt-2 border-t border-cream-300">
          <span>{tCart("total")}</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      <div className="space-y-2">
        <button
          onClick={submitWeb}
          disabled={!isValid || submitting}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? "Envoi…" : tCart("orderOnline")}
        </button>

        {whatsappNumber && (
          <button
            onClick={submitWhatsApp}
            disabled={!isValid || submitting}
            className="btn-secondary w-full disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span className="text-[#25D366] text-base">●</span>
            {tCart("orderWhatsApp")}
          </button>
        )}

        <p className="text-xs text-muted text-center pt-1">
          {tCart("payOnDelivery")}
        </p>
      </div>
    </div>
  );
}
