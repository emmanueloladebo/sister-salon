export type CartItem = {
  key: string; // `${productId}:${variantId || 'base'}`
  productId: string;
  variantId?: string | null;
  name: string;
  unitPriceKobo: number;
  imageUrl?: string | null;
  quantity: number;
};

const STORAGE_KEY = "tss_cart_v1";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("tss-cart-updated"));
  } catch {
    // Ignore storage errors
  }
}

export function addToCart(item: Omit<CartItem, "key">): CartItem[] {
  const key = `${item.productId}:${item.variantId || "base"}`;
  const current = readCart();
  const idx = current.findIndex((i) => i.key === key);
  if (idx >= 0) {
    current[idx] = { ...current[idx], quantity: current[idx].quantity + item.quantity };
  } else {
    current.push({ ...item, key });
  }
  writeCart(current);
  return current;
}

export function updateCartQty(key: string, quantity: number): CartItem[] {
  const current = readCart();
  const next =
    quantity <= 0
      ? current.filter((i) => i.key !== key)
      : current.map((i) => (i.key === key ? { ...i, quantity } : i));
  writeCart(next);
  return next;
}

export function clearCart(): void {
  writeCart([]);
}
