"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Minus, Plus, ArrowLeft, Heart } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { formatPrice, cn } from "@/lib/utils";
import { toast } from "sonner";

export interface Topping {
  id: string;
  nom: string;
  prixSupplement: number;
  inclus: boolean;
}

interface ProductDetailProps {
  product: {
    id: string;
    nom: string;
    description: string;
    prixBase: number;
    imageUrl?: string | null;
  };
  toppings: Topping[];
}

export function ProductDetail({ product, toppings }: ProductDetailProps) {
  const t = useTranslations("product");
  const router = useRouter();
  const addItem = useCart((s) => s.addItem);

  // Garnitures incluses sont pré-sélectionnées ; non incluses au choix
  const [selectedToppings, setSelectedToppings] = useState<Set<string>>(
    () => new Set(toppings.filter((t) => t.inclus).map((t) => t.id)),
  );
  const [quantite, setQuantite] = useState(1);

  const toggleTopping = (id: string) => {
    setSelectedToppings((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const total = useMemo(() => {
    const toppingsTotal = toppings
      .filter((tp) => selectedToppings.has(tp.id) && !tp.inclus)
      .reduce((sum, tp) => sum + tp.prixSupplement, 0);
    return (product.prixBase + toppingsTotal) * quantite;
  }, [product.prixBase, selectedToppings, toppings, quantite]);

  const handleAddToCart = () => {
    const chosenToppings = toppings
      .filter((tp) => selectedToppings.has(tp.id))
      .map((tp) => ({
        toppingId: tp.id,
        nom: tp.nom,
        prix: tp.inclus ? 0 : tp.prixSupplement,
      }));

    addItem({
      productId: product.id,
      nom: product.nom,
      imageUrl: product.imageUrl,
      prixUnitaire: product.prixBase,
      quantite,
      toppings: chosenToppings,
    });

    toast.success(`${product.nom} ajouté au panier`);
    router.push("/");
  };

  return (
    <div className="pb-6">
      <div className="px-4 py-3 flex justify-between items-center">
        <Link href="/" aria-label="Retour">
          <ArrowLeft className="w-5 h-5 text-chocolate" strokeWidth={1.8} />
        </Link>
        <button aria-label="Favori" className="text-coral">
          <Heart className="w-5 h-5" strokeWidth={1.8} />
        </button>
      </div>

      <div className="mx-4 mb-4 bg-chocolate-light h-44 rounded-xl flex items-center justify-center">
        <span className="text-cream-100 text-5xl">🥞</span>
      </div>

      <div className="px-4 mb-3">
        <h2 className="text-lg font-medium text-chocolate">{product.nom}</h2>
        <p className="text-xs text-muted mt-1 leading-relaxed">{product.description}</p>
        <p className="text-base font-medium text-caramel mt-2">{formatPrice(product.prixBase)}</p>
      </div>

      {toppings.length > 0 && (
        <div className="px-4 mb-4">
          <p className="text-xs font-medium text-chocolate mb-2">
            {t("toppings")} <span className="text-muted">({t("supplement")})</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {toppings.map((tp) => {
              const selected = selectedToppings.has(tp.id);
              return (
                <button
                  key={tp.id}
                  onClick={() => toggleTopping(tp.id)}
                  className={cn(
                    "chip text-xs",
                    selected ? "chip-active" : "chip-default",
                  )}
                >
                  {tp.nom}
                  {tp.inclus
                    ? " ✓"
                    : tp.prixSupplement > 0
                      ? ` +${tp.prixSupplement}`
                      : ""}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="px-4 mb-6">
        <p className="text-xs font-medium text-chocolate mb-2">{t("quantity")}</p>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setQuantite((q) => Math.max(1, q - 1))}
            className="bg-white w-9 h-9 rounded-full flex items-center justify-center text-chocolate
                       shadow-card hover:shadow-soft transition-shadow"
            aria-label="Diminuer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-base font-medium text-chocolate w-6 text-center">{quantite}</span>
          <button
            onClick={() => setQuantite((q) => q + 1)}
            className="bg-chocolate w-9 h-9 rounded-full flex items-center justify-center text-white
                       hover:bg-chocolate-light transition-colors"
            aria-label="Augmenter"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="px-4">
        <button onClick={handleAddToCart} className="btn-coral w-full">
          {t("addToCart")} · {formatPrice(total)}
        </button>
      </div>
    </div>
  );
}
