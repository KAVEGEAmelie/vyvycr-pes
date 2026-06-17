import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import type { AppLocale } from "@/i18n/request";

interface PageProps {
  params: Promise<{ numero: string }>;
}

const STATUT_LABELS: Record<string, { fr: string; en: string }> = {
  RECUE: { fr: "Reçue", en: "Received" },
  EN_PREPARATION: { fr: "En préparation", en: "Preparing" },
  PRETE: { fr: "Prête", en: "Ready" },
  EN_LIVRAISON: { fr: "En livraison", en: "Out for delivery" },
  LIVREE: { fr: "Livrée", en: "Delivered" },
  ANNULEE: { fr: "Annulée", en: "Cancelled" },
};

export default async function OrderConfirmationPage({ params }: PageProps) {
  const { numero } = await params;
  const locale = (await getLocale()) as AppLocale;

  const order = await prisma.order.findUnique({
    where: { numero },
    include: {
      items: { include: { toppings: true } },
      deliveryZone: true,
    },
  });

  if (!order) notFound();

  const statutLabel = STATUT_LABELS[order.statut][locale];

  return (
    <div className="px-4 pb-8">
      <div className="flex flex-col items-center text-center py-8">
        <div className="bg-success/10 w-20 h-20 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 className="w-10 h-10 text-success" strokeWidth={1.5} />
        </div>
        <h1 className="text-lg font-medium text-chocolate mb-1">
          Commande reçue !
        </h1>
        <p className="text-sm text-muted">
          Votre commande <span className="font-medium text-chocolate">{order.numero}</span>
        </p>
        <span className="mt-3 inline-block bg-coral/10 text-coral px-3 py-1 rounded-full text-xs font-medium">
          {statutLabel}
        </span>
      </div>

      <div className="bg-white rounded-xl p-3 shadow-card mb-3">
        <p className="text-xs text-muted uppercase tracking-wide mb-2">Récap</p>
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between text-sm text-chocolate py-1">
            <span>
              {item.quantite} × {item.nomSnapshot}
            </span>
            <span className="text-caramel font-medium">
              {formatPrice(
                (Number(item.prixSnapshot) +
                  item.toppings.reduce((s, t) => s + Number(t.prixSnapshot), 0)) *
                  item.quantite,
              )}
            </span>
          </div>
        ))}

        <div className="border-t border-cream-300 mt-2 pt-2 space-y-1">
          <div className="flex justify-between text-xs text-muted">
            <span>Sous-total</span>
            <span>{formatPrice(Number(order.sousTotal))}</span>
          </div>
          <div className="flex justify-between text-xs text-muted">
            <span>Livraison</span>
            <span>{formatPrice(Number(order.fraisLivraison))}</span>
          </div>
          <div className="flex justify-between text-sm font-medium text-chocolate pt-1">
            <span>Total</span>
            <span>{formatPrice(Number(order.total))}</span>
          </div>
        </div>
      </div>

      <div className="bg-cream-200 rounded-xl p-3 mb-6 text-xs text-chocolate leading-relaxed">
        <p>
          Votre commande sera bientôt préparée. Nous vous contacterons au{" "}
          <span className="font-medium">{order.telephoneClient}</span> pour la livraison.
        </p>
        <p className="mt-1">Paiement en espèces à la livraison.</p>
      </div>

      <Link href="/" className="btn-coral w-full block text-center">
        Retour au menu
      </Link>
    </div>
  );
}

export async function generateMetadata({ params }: PageProps) {
  const { numero } = await params;
  return { title: `Commande ${numero}` };
}
