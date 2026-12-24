import { Injectable, signal } from '@angular/core';
import { Product } from '../models/product.model';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: number;
  title: string;
  text: string;
  type: ToastType;
}

@Injectable({
  providedIn: 'root',
})
export class UiService {
  readonly isCartOpen = signal(false);
  readonly isSearchOpen = signal(false);
  readonly isSidebarOpen = signal(false);
  readonly isMobileMenuOpen = signal(false);
  readonly quickViewProduct = signal<Product | null>(null);
  readonly toasts = signal<ToastMessage[]>([]);

  private nextToastId = 1;

  openCart(): void {
    this.closeAll();
    this.isCartOpen.set(true);
  }

  closeCart(): void {
    this.isCartOpen.set(false);
  }

  openSearch(): void {
    this.closeAll();
    this.isSearchOpen.set(true);
  }

  closeSearch(): void {
    this.isSearchOpen.set(false);
  }

  openSidebar(): void {
    this.closeAll();
    this.isSidebarOpen.set(true);
  }

  closeSidebar(): void {
    this.isSidebarOpen.set(false);
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  openQuickView(product: Product): void {
    this.closeAll();
    this.quickViewProduct.set(product);
  }

  closeQuickView(): void {
    this.quickViewProduct.set(null);
  }

  closeAll(): void {
    this.isCartOpen.set(false);
    this.isSearchOpen.set(false);
    this.isSidebarOpen.set(false);
    this.quickViewProduct.set(null);
  }

  showToast(title: string, text = '', type: ToastType = 'success'): void {
    const id = this.nextToastId++;
    const toast: ToastMessage = { id, title, text, type };
    this.toasts.update((list) => [...list, toast]);
    setTimeout(() => {
      this.dismissToast(id);
    }, 3200);
  }

  dismissToast(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
