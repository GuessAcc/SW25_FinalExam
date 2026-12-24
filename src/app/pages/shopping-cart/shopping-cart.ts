import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { UiService } from '../../services/ui.service';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { CheckoutInfo } from '../../models/product.model';
import { finalize as finalizeRequest } from 'rxjs';

@Component({
  selector: 'app-shopping-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './shopping-cart.html',
})
export class ShoppingCartComponent implements OnInit {
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  private readonly ui = inject(UiService);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly couponInput = signal('');
  readonly couponMessage = signal('');
  readonly couponValid = signal(false);

  readonly showCheckout = signal(false);
  readonly orderPlaced = signal(false);
  readonly orderNumber = signal('');
  readonly checkoutError = signal('');
  readonly orderSubmitting = signal(false);

  readonly checkout: CheckoutInfo = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: 'Phnom Penh',
    country: 'Cambodia',
    paymentMethod: 'cod',
    notes: '',
  };

  ngOnInit(): void {
    this.prefillCheckoutFromUser();
    this.route.queryParamMap.subscribe((params) => {
      if (params.get('checkout') === 'true' && this.cart.items().length > 0) {
        if (this.auth.isAuthenticated()) {
          this.prefillCheckoutFromUser();
          this.showCheckout.set(true);
        } else {
          this.ui.showToast('Login Required', 'Please sign in before making a purchase.', 'warning');
          this.router.navigate(['/login'], {
            queryParams: { returnUrl: '/shopping-cart?checkout=true' },
          });
        }
      }
    });
  }

  private prefillCheckoutFromUser(): void {
    const user = this.auth.user();
    if (!user) return;
    if (!this.checkout.fullName) this.checkout.fullName = user.fullName;
    if (!this.checkout.email) this.checkout.email = user.email;
  }

  decreaseQty(itemId: string, currentQty: number): void {
    if (currentQty > 1) {
      this.cart.updateQty(itemId, currentQty - 1);
    }
  }

  increaseQty(itemId: string, currentQty: number): void {
    this.cart.updateQty(itemId, currentQty + 1);
  }

  onQtyChange(itemId: string, value: number): void {
    this.cart.updateQty(itemId, value);
  }

  removeItem(itemId: string): void {
    this.cart.removeItem(itemId);
    this.ui.showToast('Removed', 'Item removed from cart.', 'info');
  }

  applyCoupon(): void {
    const code = this.couponInput().trim();
    if (!code) {
      this.couponValid.set(false);
      this.couponMessage.set('Please enter a coupon code.');
      return;
    }

    this.api.validateCoupon(code).subscribe({
      next: (res) => {
        if (res.valid) {
          this.cart.applyCoupon(res.code);
        } else {
          this.cart.applyCoupon('');
        }
        this.couponValid.set(res.valid);
        this.couponMessage.set(res.message);
        this.ui.showToast(
          res.valid ? 'Coupon Applied' : 'Coupon Error',
          res.message,
          res.valid ? 'success' : 'warning'
        );
      },
      error: () => {
        const result = this.cart.applyCoupon(code);
        this.couponValid.set(result.valid);
        this.couponMessage.set(result.message);
        this.ui.showToast(
          result.valid ? 'Coupon Applied' : 'Coupon Error',
          result.message,
          result.valid ? 'success' : 'warning'
        );
      },
    });
  }

  openCheckout(): void {
    if (this.cart.items().length === 0) {
      this.ui.showToast('Cart is empty', 'Please add items before checkout.', 'warning');
      return;
    }
    if (!this.auth.isAuthenticated()) {
      this.ui.showToast('Login Required', 'Please sign in before making a purchase.', 'warning');
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: '/shopping-cart?checkout=true' },
      });
      return;
    }
    this.prefillCheckoutFromUser();
    this.orderPlaced.set(false);
    this.showCheckout.set(true);
  }

  placeOrder(): void {
    if (this.orderSubmitting()) return;

    if (this.cart.items().length === 0) {
      this.ui.showToast('Cart is empty', 'Please add items before payment.', 'warning');
      return;
    }

    if (!this.auth.isAuthenticated()) {
      this.ui.showToast('Login Required', 'Please sign in before completing your order.', 'warning');
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: '/shopping-cart?checkout=true' },
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (
      !this.checkout.fullName.trim() ||
      !emailRegex.test(this.checkout.email.trim()) ||
      !this.checkout.phone.trim() ||
      !this.checkout.address.trim()
    ) {
      this.checkoutError.set('Please complete all required checkout fields with a valid email.');
      return;
    }

    this.checkoutError.set('');
    const payload = {
      ...this.checkout,
      shippingMethod: this.cart.shippingMethod(),
      couponCode: this.cart.couponCode(),
      items: this.cart.items().map((i) => ({
        productId: i.productId,
        qty: i.qty,
        size: i.size,
        color: i.color,
      })),
    };

    const finalize = (orderNum: string) => {
      this.orderNumber.set(orderNum);
      this.cart.clear();
      this.showCheckout.set(false);
      this.orderPlaced.set(true);
      this.couponInput.set('');
      this.couponMessage.set('');
      this.ui.showToast('Order Placed!', `Order ${orderNum} has been placed.`, 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    this.orderSubmitting.set(true);
    this.api
      .createOrder(payload)
      .pipe(finalizeRequest(() => this.orderSubmitting.set(false)))
      .subscribe({
        next: (order) => finalize(order.orderNumber),
        error: (err) => {
          if (err?.status === 401) {
            this.auth.logout();
            this.ui.showToast('Session Expired', 'Please sign in again to place your order.', 'warning');
            this.router.navigate(['/login'], {
              queryParams: { returnUrl: '/shopping-cart?checkout=true' },
            });
            return;
          }
          this.checkoutError.set(
            err?.error?.message || 'Unable to place your order right now. Please try again.'
          );
        },
      });
  }
}
