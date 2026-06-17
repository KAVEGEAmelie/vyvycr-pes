"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { clientUUID } from "./utils";

// ---------------------------------------------------------------------
//  Types
// ---------------------------------------------------------------------

export interface CartToppingChoice {
  toppingId: string;
  nom: string;
  prix: number;
}

export interface CartItem {
  lineId: string;            // UUID local — clé d'identification de la ligne
  productId: string;
  nom: string;
  imageUrl?: string | null;
  prixUnitaire: number;
  quantite: number;
  toppings: CartToppingChoice[];
  commentaire?: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "lineId">) => void;
  removeItem: (lineId: string) => void;
  updateQuantity: (lineId: string, quantite: number) => void;
  clear: () => void;
  // Sélecteurs dérivés
  count: () => number;
  subtotal: () => number;
}

// ---------------------------------------------------------------------
//  Store
// ---------------------------------------------------------------------

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) =>
        set((state) => ({
          items: [...state.items, { ...item, lineId: clientUUID() }],
        })),

      removeItem: (lineId) =>
        set((state) => ({
          items: state.items.filter((i) => i.lineId !== lineId),
        })),

      updateQuantity: (lineId, quantite) =>
        set((state) => ({
          items: state.items
            .map((i) => (i.lineId === lineId ? { ...i, quantite } : i))
            .filter((i) => i.quantite > 0),
        })),

      clear: () => set({ items: [] }),

      count: () =>
        get().items.reduce((sum, i) => sum + i.quantite, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => {
          const toppingsTotal = i.toppings.reduce((s, t) => s + t.prix, 0);
          return sum + (i.prixUnitaire + toppingsTotal) * i.quantite;
        }, 0),
    }),
    {
      name: "creperie-cart",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
