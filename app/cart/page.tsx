"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";
import { BottomNav } from "@/components/client/BottomNav";

export default function CartPage() {
  const t = useTranslations("cart");
  const items = useCart((s) => s.items);
  const updateQuantity = useCart((s) => s.updateQuantity);
  const removeItem = useCart((s) => s.removeItem);
  const subtotal = useCart((s) => s.subtotal());

  // Évite hydratation mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="px-4 py-3">
        <p className="text-muted text-sm">Chargement…</p>
      </div>
    );
  }

  return (
    <>
      <div className="px-4 py-3 flex items-center gap-3">
        <Link href="/" aria-label="Retour">
          <ArrowLeft className="w-5 h-5 text-chocolate" strokeWidth={1.8} />
        </Link>
        <h1 className="text-base font-medium text-chocolate">
          {t("title")} {items.length > 0 && `(${items.length})`}
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-6">
          <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center shadow-card mb-4">
            <ShoppingBag className="w-8 h-8 text-caramel" strokeWidth={1.5} />
          </div>
          <p className="text-muted text-sm text-center mb-6">{t("empty")}</p>
          <Link href="/" className="btn-coral">
            Voir le menu
          </Link>
        </div>
      ) : (
        <>
          <div className="px-4 space-y-2 mb-4">
            {items.map((item) => {
              const itemTotal =
                (item.prixUnitaire + item.toppings.reduce((s, t) => s + t.prix, 0)) *
                item.quantite;
              return (
                <div key={item.lineId} className="bg-white rounded-xl p-3 shadow-card">
                  <div className="flex gap-3">
                    <div className="bg-chocolate-light w-14 h-14 rounded-md flex-shrink-0 flex items-center justify-center">
                      <span className="text-cream-200 text-xl">🥞</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="text-sm font-medium text-chocolate leading-tight">
                          {item.nom}
                        </h3>
                        <button
                          onClick={() => removeItem(item.lineId)}
                          aria-label="Supprimer"
                          className="text-danger flex-shrink-0"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.8} />
                        </button>
                      </div>
                      {item.toppings.length > 0 && (
                        <p className="text-xs text-muted mt-1">
                          + {item.toppings.map((t) => t.nom).join(", ")}
                        </p>
                      )}
                      <div className="flex justify-between items-center mt-2">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(item.lineId, item.quantite - 1)}
                            className="bg-cream-200 w-6 h-6 rounded-full flex items-center justify-center text-chocolate"
                            aria-label="Diminuer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-medium text-chocolate w-4 text-center">
                            {item.quantite}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.lineId, item.quantite + 1)}
                            className="bg-chocolate w-6 h-6 rounded-full flex items-center justify-center text-white"
                            aria-label="Augmenter"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-medium text-caramel">
                          {formatPrice(itemTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-4 mb-4">
            <div className="bg-white rounded-xl p-3 shadow-card">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">{t("subtotal")}</span>
                <span className="text-base font-medium text-chocolate">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="text-xs text-muted mt-1">
                Frais de livraison calculés à l&apos;étape suivante
              </p>
            </div>
          </div>

          <div className="px-4 mb-6">
            <Link href="/checkout" className="btn-coral w-full block text-center">
              Passer la commande
            </Link>
          </div>
        </>
      )}

      <BottomNav />
    </>
  );
}
