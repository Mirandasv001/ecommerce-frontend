/**
 * Cart Store
 * Global state management for shopping cart using Zustand
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import type { Cart, CartItem, Product, ProductVariant } from '@/types';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  
  // Computed values
  itemCount: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  
  // Actions
  addItem: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  getCart: () => Cart;
}

const TAX_RATE = 0.21; // 21% VAT
const FREE_SHIPPING_THRESHOLD = 50;
const STANDARD_SHIPPING = 4.99;

const calculateTotals = (items: CartItem[]) => {
  const subtotal = items.reduce(
    (sum, item) => sum + (item.variant?.price || item.product.price) * item.quantity,
    0
  );
  const tax = subtotal * TAX_RATE;
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  const total = subtotal + tax + shipping;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  
  return { subtotal, tax, shipping, total, itemCount };
};

const generateItemId = (productId: string, variantId?: string) => 
  variantId ? `${productId}-${variantId}` : productId;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      get itemCount() {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      get subtotal() {
        return get().items.reduce(
          (sum, item) => sum + (item.variant?.price || item.product.price) * item.quantity,
          0
        );
      },

      get tax() {
        return get().subtotal * TAX_RATE;
      },

      get shipping() {
        return get().subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
      },

      get total() {
        return get().subtotal + get().tax + get().shipping;
      },

      addItem: (product: Product, variant?: ProductVariant, quantity = 1) => {
        const itemId = generateItemId(product.id, variant?.id);
        const existingItem = get().items.find(item => item.id === itemId);
        
        if (existingItem) {
          const newQuantity = existingItem.quantity + quantity;
          const maxStock = variant?.stock ?? product.stock;
          
          if (newQuantity > maxStock) {
            // Could trigger a toast notification here
            return;
          }
          
          set(state => ({
            items: state.items.map(item =>
              item.id === itemId ? { ...item, quantity: newQuantity } : item
            ),
          }));
        } else {
          const maxStock = variant?.stock ?? product.stock;
          if (quantity > maxStock) return;
          
          const newItem: CartItem = {
            id: itemId,
            productId: product.id,
            variantId: variant?.id,
            quantity,
            product,
            variant,
          };
          
          set(state => ({ items: [...state.items, newItem] }));
        }
        
        // Auto-open cart when adding items
        set({ isOpen: true });
      },

      removeItem: (itemId: string) => {
        set(state => ({
          items: state.items.filter(item => item.id !== itemId),
        }));
      },

      updateQuantity: (itemId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }
        
        const item = get().items.find(i => i.id === itemId);
        if (!item) return;
        
        const maxStock = item.variant?.stock ?? item.product.stock;
        if (quantity > maxStock) return;
        
        set(state => ({
          items: state.items.map(i =>
            i.id === itemId ? { ...i, quantity } : i
          ),
        }));
      },

      clearCart: () => {
        set({ items: [] });
      },

      toggleCart: () => {
        set(state => ({ isOpen: !state.isOpen }));
      },

      openCart: () => {
        set({ isOpen: true });
      },

      closeCart: () => {
        set({ isOpen: false });
      },

      getCart: (): Cart => {
        const items = get().items;
        const totals = calculateTotals(items);
        return {
          items,
          ...totals,
        };
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: state => ({ items: state.items }),
    }
  )
);

// Selectors for performance (avoid re-renders when unrelated state changes)
export const useCartItems = () => useCartStore(state => state.items);
export const useCartItemCount = () => useCartStore(state => state.itemCount);
export const useCartSubtotal = () => useCartStore(state => state.subtotal);
export const useCartTax = () => useCartStore(state => state.tax);
export const useCartShipping = () => useCartStore(state => state.shipping);
export const useCartTotal = () => useCartStore(state => state.total);
export const useCartIsOpen = () => useCartStore(state => state.isOpen);
export const useCartActions = () => useCartStore(useShallow(state => ({
  addItem: state.addItem,
  removeItem: state.removeItem,
  updateQuantity: state.updateQuantity,
  clearCart: state.clearCart,
  toggleCart: state.toggleCart,
  openCart: state.openCart,
  closeCart: state.closeCart,
  getCart: state.getCart,
})));