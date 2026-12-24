import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { OrderRecord } from '../../models/auth.model';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-orders.html',
})
export class MyOrdersComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);

  readonly orders = signal<OrderRecord[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.api.getMyOrders().subscribe({
      next: (list) => {
        this.orders.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Unable to load your orders right now.');
        this.loading.set(false);
      },
    });
  }

  formatPayment(method: OrderRecord['paymentMethod']): string {
    switch (method) {
      case 'card':
        return 'Credit / Debit Card';
      case 'bank':
        return 'Bank Transfer';
      default:
        return 'Cash on Delivery';
    }
  }
}
