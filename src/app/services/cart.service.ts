import { Injectable, computed, inject, signal } from '@angular/core';
import { CartItem, Product } from '../models/product.model';
import { STORE_INFO } from '../data/store.data';
import { ApiService } from './api.service';

const CART_STORAGE_KEY = 'cozastore_angular_cart_v1';

const COUPONS: Record<string, number> = {
  SAVE10: 0.1,
  COZA20: 0.2,
  WELCOME15: 0.15,
};

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly api = inject(ApiService);
  readonly items = signal<CartItem[]>(this.loadFromStorage());
  readonly couponCode = signal<string>('');
  readonly shippingMethod = signal<'standard' | 'express'>('standard');

  constructor() {
    this.syncFromApi();
  }

  syncFromApi(): void {
    this.api.getCart().subscribe({
      next: (res) => {
        if (Array.isArray(res.items)) {
          this.items.set(res.items);
          this.saveToStorage();
        }
      },
      error: () => {},
    });
  }

  readonly itemCount = computed(() =>
    this.items().reduce((sum, item) => sum + item.qty, 0)
  );

  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.price * item.qty, 0)
  );

  readonly discountRate = computed(() => {
    const code = this.couponCode().trim().toUpperCase();
    return COUPONS[code] ?? 0;
  });

  readonly discountAmount = computed(
    () => this.subtotal() * this.discountRate()
  );

  readonly shippingCost = computed(() => {
    if (this.items().length === 0) return 0;
    if (this.shippingMethod() === 'express') {
      return STORE_INFO.expressShippingFee;
    }
    return this.subtotal() >= STORE_INFO.shippingFreeThreshold
      ? 0
      : STORE_INFO.standardShippingFee;
  });

  readonly total = computed(() =>
    Math.max(0, this.subtotal() - this.discountAmount() + this.shippingCost())
  );

  addItem(
    product: Product,
    qty = 1,
    size = '',
    color = ''
  ): CartItem {
    const cleanQty = this.clampQty(qty);
    const cleanSize = this.sanitizeOption(size);
    const cleanColor = this.sanitizeOption(color);
    const id = this.buildId(product.id, cleanSize, cleanColor);

    let added: CartItem = {
      id,
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: cleanQty,
      size: cleanSize,
      color: cleanColor,
    };

    this.items.update((current) => {
      const existingIndex = current.findIndex((i) => i.id === id);
      if (existingIndex >= 0) {
        const next = [...current];
        const existing = next[existingIndex];
        const updated: CartItem = {
          ...existing,
          qty: this.clampQty(existing.qty + cleanQty),
        };
        next[existingIndex] = updated;
        added = updated;
        return next;
      }
      return [...current, added];
    });

    this.saveToStorage();
    this.api.addToCart({
      productId: product.id,
      qty: cleanQty,
      size: cleanSize,
      color: cleanColor,
    }).subscribe({
      next: (res) => {
        if (Array.isArray(res.items)) {
          this.items.set(res.items);
          this.saveToStorage();
        }
      },
      error: () => {},
    });
    return added;
  }

  updateQty(itemId: string, qty: number): void {
    const cleanQty = this.clampQty(qty);
    this.items.update((current) =>
      current.map((item) =>
        item.id === itemId ? { ...item, qty: cleanQty } : item
      )
    );
    this.saveToStorage();
    this.api.updateCartItem(itemId, cleanQty).subscribe({
      next: (res) => {
        if (Array.isArray(res.items)) {
          this.items.set(res.items);
          this.saveToStorage();
        }
      },
      error: () => {},
    });
  }

  removeItem(itemId: string): void {
    this.items.update((current) => current.filter((item) => item.id !== itemId));
    this.saveToStorage();
    this.api.removeFromCart(itemId).subscribe({
      next: (res) => {
        if (Array.isArray(res.items)) {
          this.items.set(res.items);
          this.saveToStorage();
        }
      },
      error: () => {},
    });
  }

  clear(): void {
    this.items.set([]);
    this.couponCode.set('');
    this.saveToStorage();
    this.api.clearCart().subscribe({ error: () => {} });
  }

  applyCoupon(rawCode: string): { valid: boolean; message: string } {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      this.couponCode.set('');
      return { valid: false, message: 'Please enter a coupon code.' };
    }
    if (COUPONS[code]) {
      this.couponCode.set(code);
      const pct = Math.round(COUPONS[code] * 100);
      return { valid: true, message: `Coupon ${code} applied (${pct}% off)!` };
    }
    return {
      valid: false,
      message: 'Invalid coupon code. Try SAVE10, WELCOME15, or COZA20.',
    };
  }

  setShippingMethod(method: 'standard' | 'express'): void {
    this.shippingMethod.set(method);
  }

  private clampQty(value: number): number {
    const parsed = Math.floor(Number(value));
    if (Number.isNaN(parsed) || parsed < 1) return 1;
    return Math.min(parsed, 99);
  }

  private sanitizeOption(value: string): string {
    const trimmed = (value || '').trim();
    if (!trimmed || /choose|select/i.test(trimmed)) return '';
    return trimmed;
  }

  private buildId(productId: number, size: string, color: string): string {
    const slug = (v: string) =>
      v.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const parts = [String(productId)];
    if (slug(size)) parts.push(slug(size));
    if (slug(color)) parts.push(slug(color));
    return parts.join('-');
  }

  private loadFromStorage(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.items()));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }
}
