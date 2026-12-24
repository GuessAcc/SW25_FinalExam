import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { UiService } from '../../services/ui.service';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart-drawer.html',
})
export class CartDrawerComponent {
  readonly cart = inject(CartService);
  readonly ui = inject(UiService);
  private readonly router = inject(Router);

  removeItem(id: string): void {
    this.cart.removeItem(id);
    this.ui.showToast('Removed', 'Item removed from your cart.', 'info');
  }

  goToCart(checkout = false): void {
    this.ui.closeCart();
    if (checkout) {
      this.router.navigate(['/shopping-cart'], { queryParams: { checkout: 'true' } });
    } else {
      this.router.navigate(['/shopping-cart']);
    }
  }
}
