import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../services/wishlist.service';
import { CartService } from '../../services/cart.service';
import { UiService } from '../../services/ui.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="bg-img1 txt-center p-lr-15 p-tb-92" style="background-image: url('images/bg-01.jpg');">
      <h2 class="ltext-105 cl0 txt-center">My Wishlist</h2>
    </section>

    <section class="bg0 p-t-75 p-b-120">
      <div class="container">
        @if (wishlist.products().length === 0) {
          <div class="empty-state">
            <i class="zmdi zmdi-favorite-outline"></i>
            <h4 class="mtext-105 cl2 p-b-10">Your wishlist is empty</h4>
            <p class="stext-102 cl6 p-b-20">Save your favorite pieces here to shop them later.</p>
            <a
              routerLink="/product"
              class="flex-c-m stext-101 cl0 size-101 bg1 bor1 hov-btn1 p-lr-15 trans-04 m-lr-auto"
              style="max-width: 220px;"
            >
              Explore Shop
            </a>
          </div>
        } @else {
          <div class="row">
            @for (product of wishlist.products(); track product.id) {
              <div class="col-sm-6 col-md-4 col-lg-3 p-b-35">
                <div class="block2">
                  <div class="block2-pic hov-img0">
                    <img [src]="product.image" [alt]="product.name" />
                    <button
                      type="button"
                      class="block2-btn flex-c-m stext-103 cl2 size-102 bg0 bor2 hov-btn1 p-lr-15 trans-04 border-0"
                      (click)="moveToCart(product)"
                    >
                      Add to Cart
                    </button>
                  </div>

                  <div class="block2-txt flex-w flex-t p-t-14">
                    <div class="block2-txt-child1 flex-col-l">
                      <a [routerLink]="['/product', product.id]" class="stext-104 cl4 hov-cl1 trans-04 p-b-6">
                        {{ product.name }}
                      </a>
                      <span class="stext-105 cl3">&#36;{{ product.price.toFixed(2) }}</span>
                    </div>

                    <div class="block2-txt-child2 flex-r p-t-3">
                      <button
                        type="button"
                        class="bg-none border-0 cl6 hov-cl1 trans-04 fs-18"
                        title="Remove from wishlist"
                        (click)="remove(product)"
                      >
                        <i class="zmdi zmdi-close"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class WishlistComponent {
  readonly wishlist = inject(WishlistService);
  private readonly cart = inject(CartService);
  private readonly ui = inject(UiService);

  moveToCart(product: Product): void {
    this.cart.addItem(product, 1);
    this.wishlist.remove(product.id);
    this.ui.showToast(product.name, 'Moved to your shopping cart!', 'success');
  }

  remove(product: Product): void {
    this.wishlist.remove(product.id);
    this.ui.showToast(product.name, 'Removed from wishlist.', 'info');
  }
}
