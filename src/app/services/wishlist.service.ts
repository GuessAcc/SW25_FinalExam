import { Injectable, computed, inject, signal } from '@angular/core';
import { Product } from '../models/product.model';
import { ApiService } from './api.service';
import { ProductService } from './product.service';

const WISHLIST_STORAGE_KEY = 'cozastore_angular_wishlist_v1';

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  private readonly api = inject(ApiService);
  private readonly productService = inject(ProductService);
  readonly ids = signal<number[]>(this.loadFromStorage());

  readonly count = computed(() => this.ids().length);

  readonly products = computed<Product[]>(() => {
    const idSet = new Set(this.ids());
    return this.productService.allProducts().filter((p) => idSet.has(p.id));
  });

  constructor() {
    this.syncFromApi();
  }

  syncFromApi(): void {
    this.api.getWishlist().subscribe({
      next: (res) => {
        if (Array.isArray(res.productIds)) {
          this.ids.set(res.productIds);
          this.saveToStorage();
        }
      },
      error: () => {},
    });
  }

  isInWishlist(productId: number): boolean {
    return this.ids().includes(productId);
  }

  toggle(productId: number): boolean {
    let added = false;
    this.ids.update((current) => {
      if (current.includes(productId)) {
        added = false;
        return current.filter((id) => id !== productId);
      }
      added = true;
      return [...current, productId];
    });
    this.saveToStorage();
    const request$ = added
      ? this.api.addToWishlist(productId)
      : this.api.removeFromWishlist(productId);
    request$.subscribe({
      next: (res) => {
        if (Array.isArray(res.productIds)) {
          this.ids.set(res.productIds);
          this.saveToStorage();
        }
      },
      error: () => {},
    });
    return added;
  }

  remove(productId: number): void {
    this.ids.update((current) => current.filter((id) => id !== productId));
    this.saveToStorage();
    this.api.removeFromWishlist(productId).subscribe({
      next: (res) => {
        if (Array.isArray(res.productIds)) {
          this.ids.set(res.productIds);
          this.saveToStorage();
        }
      },
      error: () => {},
    });
  }

  clear(): void {
    this.ids.set([]);
    this.saveToStorage();
    this.api.clearWishlist().subscribe({ error: () => {} });
  }

  private loadFromStorage(): number[] {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((v): v is number => typeof v === 'number')
        : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(this.ids()));
    } catch {
      // Ignore storage errors
    }
  }
}
