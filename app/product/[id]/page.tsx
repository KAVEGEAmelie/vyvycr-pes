import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { prisma, pickI18n } from "@/lib/prisma";
import type { AppLocale } from "@/i18n/request";
import { ProductDetail, type Topping } from "@/components/client/ProductDetail";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  const locale = (await getLocale()) as AppLocale;

  const product = await prisma.product.findUnique({
    where: { id, disponible: true },
    include: {
      toppings: {
        include: {
          topping: true,
        },
      },
    },
  });

  if (!product) notFound();

  const toppings: Topping[] = product.toppings
    .filter((pt) => pt.topping.disponible)
    .map((pt) => ({
      id: pt.topping.id,
      nom: pickI18n(pt.topping.nomI18n, locale),
      prixSupplement: Number(pt.topping.prixSupplement),
      inclus: pt.inclus,
    }));

  return (
    <ProductDetail
      product={{
        id: product.id,
        nom: pickI18n(product.nomI18n, locale),
        description: pickI18n(product.descriptionI18n, locale),
        prixBase: Number(product.prixBase),
        imageUrl: product.imageUrl,
      }}
      toppings={toppings}
    />
  );
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const locale = (await getLocale()) as AppLocale;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return { title: "Produit introuvable" };
  return { title: pickI18n(product.nomI18n, locale) };
}
