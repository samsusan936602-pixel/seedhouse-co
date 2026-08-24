"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product, ProductVariant } from "@/lib/api/types";

interface CartItem {
  productId: string;
  variantId: string;
  title: string;
  variantTitle: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  addToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  openCart: () => void;
  closeCart: () => void;
  clear: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      addToCart: (product, variant, quantity) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.productId === product.id && i.variantId === variant.id
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === product.id && i.variantId === variant.id
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
              isOpen: true,
            };
          }
          return {
            items: [
              ...state.items,
              {
                productId: product.id,
                variantId: variant.id,
                title: product.title,
                variantTitle: variant.title,
                price: variant.price,
                image: product.images[0],
                quantity,
              },
            ],
            isOpen: true,
          };
        }),
      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variantId === variantId)
          ),
        })),
      updateQuantity: (productId, variantId, quantity) =>
        set((state) => ({
          items: quantity <= 0
            ? state.items.filter((i) => !(i.productId === productId && i.variantId === variantId))
            : state.items.map((i) =>
                i.productId === productId && i.variantId === variantId
                  ? { ...i, quantity }
                  : i
              ),
        })),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      clear: () => set({ items: [] }),
    }),
    { name: "seedhouse-cart" }
  )
);
