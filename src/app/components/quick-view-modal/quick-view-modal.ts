import { Component, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UiService } from '../../services/ui.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-quick-view-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './quick-view-modal.html',
})
export class QuickViewModalComponent {
  readonly ui = inject(UiService);
  private readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);

  readonly activeImage = signal('');
  readonly selectedSize = signal('');
  readonly selectedColor = signal('');
  readonly qty = signal(1);

  constructor() {
    effect(() => {
      const product = this.ui.quickViewProduct();
      if (product) {
        this.activeImage.set(product.gallery[0] || product.image);
        this.selectedSize.set('');
        this.selectedColor.set('');
        this.qty.set(1);
      }
    });
  }

  selectImage(img: string): void {
    this.activeImage.set(img);
  }

  decreaseQty(): void {
    this.qty.update((q) => (q > 1 ? q - 1 : 1));
  }

  increaseQty(): void {
    this.qty.update((q) => Math.min(99, q + 1));
  }

  onQtyInput(val: number): void {
    const n = Math.floor(Number(val));
    this.qty.set(Number.isNaN(n) || n < 1 ? 1 : Math.min(99, n));
  }

  addToCart(): void {
    const product = this.ui.quickViewProduct();
    if (!product) return;
    const missingOptions = [
      ...(product.sizes.length && !this.selectedSize() ? ['size'] : []),
      ...(product.colors.length && !this.selectedColor() ? ['color'] : []),
    ];
    if (missingOptions.length) {
      this.ui.showToast(
        'Choose your options',
        `Please select a ${missingOptions.join(' and ')} before adding this item.`,
        'warning'
      );
      return;
    }
    this.cart.addItem(
      product,
      this.qty(),
      this.selectedSize(),
      this.selectedColor()
    );
    this.ui.showToast(product.name, 'Added to your shopping cart!', 'success');
    this.ui.closeQuickView();
  }

  toggleWishlist(): void {
    const product = this.ui.quickViewProduct();
    if (!product) return;
    const added = this.wishlist.toggle(product.id);
    this.ui.showToast(
      product.name,
      added ? 'Added to your wishlist!' : 'Removed from your wishlist.',
      added ? 'success' : 'info'
    );
  }
}
