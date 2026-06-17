import { getLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { prisma, pickI18n } from "@/lib/prisma";
import type { AppLocale } from "@/i18n/request";
import { CheckoutForm } from "./CheckoutForm";

export default async function CheckoutPage() {
  const locale = (await getLocale()) as AppLocale;

  const zonesRaw = await prisma.deliveryZone.findMany({
    where: { actif: true },
    orderBy: { prixLivraison: "asc" },
  });

  const zones = zonesRaw.map((z) => ({
    id: z.id,
    nom: pickI18n(z.nomI18n, locale),
    prix: Number(z.prixLivraison),
  }));

  return (
    <>
      <div className="px-4 py-3 flex items-center gap-3">
        <Link href="/cart" aria-label="Retour">
          <ArrowLeft className="w-5 h-5 text-chocolate" strokeWidth={1.8} />
        </Link>
        <h1 className="text-base font-medium text-chocolate">Validation</h1>
      </div>

      <CheckoutForm zones={zones} locale={locale === "en" ? "EN" : "FR"} />
    </>
  );
}
