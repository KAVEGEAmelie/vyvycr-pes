import { getLocale, getTranslations } from "next-intl/server";
import { Search } from "lucide-react";
import { prisma, pickI18n } from "@/lib/prisma";
import type { AppLocale } from "@/i18n/request";
import { Header } from "@/components/client/Header";
import { CategoryPills } from "@/components/client/CategoryPills";
import { ProductCard } from "@/components/client/ProductCard";
import { BottomNav } from "@/components/client/BottomNav";

interface HomePageProps {
  searchParams: Promise<{ cat?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const locale = (await getLocale()) as AppLocale;
  const { cat } = await searchParams;
  const t = await getTranslations("home");

  // Fetch parallèle des catégories et produits
  const [categoriesRaw, productsRaw] = await Promise.all([
    prisma.category.findMany({ orderBy: { ordre: "asc" } }),
    prisma.product.findMany({
      where: {
        disponible: true,
        ...(cat ? { category: { slug: cat } } : {}),
      },
      include: { category: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const categories = categoriesRaw.map((c) => ({
    id: c.id,
    slug: c.slug,
    nom: pickI18n(c.nomI18n, locale),
  }));

  const products = productsRaw.map((p) => ({
    id: p.id,
    nom: pickI18n(p.nomI18n, locale),
    prix: Number(p.prixBase),
    imageUrl: p.imageUrl,
    categorySlug: p.category.slug,
  }));

  // Produit "vedette" : premier de la liste (à terme, un flag `featured` en BDD)
  const featured = products[0];

  return (
    <>
      <Header />

      <div className="px-4 pb-3">
        <div className="bg-white rounded-lg px-3 py-2 flex items-center gap-2 shadow-card">
          <Search className="w-4 h-4 text-muted" strokeWidth={1.8} />
          <span className="text-sm text-muted">{t("searchPlaceholder")}</span>
        </div>
      </div>

      <CategoryPills categories={categories} allLabel={t("categoryAll")} />

      {featured && !cat && (
        <div className="mx-4 my-3 bg-chocolate rounded-xl p-4">
          <p className="text-xs text-cream-200 tracking-wide uppercase">
            {t("dailyPick")}
          </p>
          <p className="text-sm font-medium text-white mt-1">{featured.nom}</p>
          <p className="text-xs text-cream-200 mt-1">
            Dès {new Intl.NumberFormat("fr-FR").format(featured.prix)} FCFA
          </p>
        </div>
      )}

      <div className="px-4 pt-2 pb-6 grid grid-cols-2 gap-3">
        {products.length === 0 ? (
          <p className="col-span-2 text-center text-muted text-sm py-8">
            Aucun produit dans cette catégorie pour l&apos;instant.
          </p>
        ) : (
          products.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              nom={p.nom}
              prix={p.prix}
              imageUrl={p.imageUrl}
              fallbackBg={
                p.categorySlug === "crepes-salees"
                  ? "#C19D6A"
                  : p.categorySlug === "gaufres"
                    ? "#F4C28A"
                    : "#E8C887"
              }
            />
          ))
        )}
      </div>

      <BottomNav />
    </>
  );
}
