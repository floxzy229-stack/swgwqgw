'use client'

import { create } from 'zustand'
import { maxQuantity, type BasketItem, type ElementName } from '@/lib/shop'

type GroveState = {
  element: ElementName | null
  preview: ElementName | null
  select: (element: ElementName | null) => void
  previewElement: (element: ElementName | null) => void
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  basket: BasketItem[]
  add: (id: string) => boolean
  update: (id: string, quantity: number) => void
  empty: () => void
}

export const useGrove = create<GroveState>((set, get) => ({
  element: null,
  preview: null,
  select: (element) => set({ element, preview: null }),
  previewElement: (preview) => set({ preview }),
  cartOpen: false,
  setCartOpen: (cartOpen) => set({ cartOpen }),
  basket: [],
  add: (id) => {
    const current = get().basket.find((item) => item.id === id)
    if (current) {
      if (current.quantity >= maxQuantity) return false
      get().update(id, current.quantity + 1)
    } else {
      set(({ basket }) => ({ basket: [...basket, { id, quantity: 1 }] }))
    }
    return true
  },
  update: (id, quantity) => {
    if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > maxQuantity) return
    set(({ basket }) => ({
      basket: quantity === 0
        ? basket.filter((item) => item.id !== id)
        : basket.map((item) => (item.id === id ? { id, quantity } : item)),
    }))
  },
  empty: () => set({ basket: [], cartOpen: false }),
}))
