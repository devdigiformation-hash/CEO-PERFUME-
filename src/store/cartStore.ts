import { useCallback, useEffect, useState } from 'react';
import { PERFUME_VARIANTS, VariantId } from '../data/productData';

export interface CartItem {
  variantId: VariantId;
  quantity: number;
}

const STORAGE_KEY = 'ceo_al_jayyid_demo_cart_v1';

function readInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        (item?.variantId === '50ml' || item?.variantId === '100ml') &&
        typeof item.quantity === 'number' &&
        item.quantity >= 1 &&
        item.quantity <= 9
    );
  } catch {
    return [];
  }
}

export function useCartStore() {
  const [items, setItems] = useState<CartItem[]>(readInitialCart);
  const [isOpen, setIsOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted modes
    }
  }, [items]);

  const addItem = useCallback((variantId: VariantId, qty: number) => {
    const clampedAdd = Math.max(1, Math.min(9, Math.floor(qty)));
    const variant = PERFUME_VARIANTS[variantId];
    setItems((prev) => {
      const existing = prev.find((it) => it.variantId === variantId);
      if (existing) {
        const nextQty = Math.min(9, existing.quantity + clampedAdd);
        return prev.map((it) =>
          it.variantId === variantId ? { ...it, quantity: nextQty } : it
        );
      }
      return [...prev, { variantId, quantity: clampedAdd }];
    });
    setAnnouncement(`Added ${clampedAdd} x CEO ${variant.label} to your demo bag.`);
    setIsOpen(true);
  }, []);

  const updateQuantity = useCallback((variantId: VariantId, nextQty: number) => {
    if (nextQty <= 0) {
      setItems((prev) => prev.filter((it) => it.variantId !== variantId));
      return;
    }
    const clamped = Math.max(1, Math.min(9, Math.floor(nextQty)));
    setItems((prev) =>
      prev.map((it) => (it.variantId === variantId ? { ...it, quantity: clamped } : it))
    );
  }, []);

  const removeItem = useCallback((variantId: VariantId) => {
    setItems((prev) => prev.filter((it) => it.variantId !== variantId));
    setAnnouncement(`Removed CEO ${PERFUME_VARIANTS[variantId].label} from your demo bag.`);
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAnnouncement('Demo bag cleared.');
  }, []);

  const totalCount = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotalPkr = items.reduce(
    (sum, it) => sum + PERFUME_VARIANTS[it.variantId].pricePkr * it.quantity,
    0
  );
  // Official Al Jayyid shipping rule: FREE on orders over Rs. 3,500 (including 100ML); Rs. 300 otherwise
  const qualifiesFreeDelivery = subtotalPkr === 0 || subtotalPkr >= 3500;
  const shippingPkr = subtotalPkr === 0 ? 0 : qualifiesFreeDelivery ? 0 : 300;
  const totalPkr = subtotalPkr + shippingPkr;

  return {
    items,
    isOpen,
    setIsOpen,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalCount,
    subtotalPkr,
    shippingPkr,
    totalPkr,
    qualifiesFreeDelivery,
    announcement,
  };
}
