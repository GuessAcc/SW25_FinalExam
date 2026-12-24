import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { UiService } from '../../services/ui.service';
import { STORE_INFO } from '../../data/store.data';
import { OrderRecord, OrderStatus } from '../../models/auth.model';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-orders.html',
})
export class AdminOrdersComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  private readonly ui = inject(UiService);
  private readonly router = inject(Router);

  readonly store = STORE_INFO;
  readonly statuses: OrderStatus[] = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];

  readonly orders = signal<OrderRecord[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly searchQuery = signal('');
  readonly statusFilter = signal<'all' | OrderStatus>('all');
  readonly selectedOrder = signal<OrderRecord | null>(null);
  readonly updatingOrder = signal<string | null>(null);

  readonly filteredOrders = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();

    return this.orders().filter((order) => {
      if (status !== 'all' && order.status !== status) return false;
      if (!q) return true;
      const hay = [
        order.orderNumber,
        order.fullName,
        order.email,
        order.customerEmail || '',
        order.phone,
        order.city,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  });

  readonly totalRevenue = computed(() =>
    this.orders().reduce((sum, o) => sum + o.total, 0)
  );

  readonly pendingCount = computed(() =>
    this.orders().filter((o) => o.status === 'Confirmed' || o.status === 'Processing').length
  );

  readonly deliveredCount = computed(() =>
    this.orders().filter((o) => o.status === 'Delivered').length
  );

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getAllOrders().subscribe({
      next: (list) => {
        this.orders.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Unable to load customer orders.');
        if (err?.status === 401 || err?.status === 403) {
          this.router.navigate(['/admin/login']);
        }
      },
    });
  }

  itemCount(order: OrderRecord): number {
    return order.items.reduce((sum, i) => sum + i.qty, 0);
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

  updateStatus(order: OrderRecord, status: OrderStatus): void {
    if (order.status === status) return;
    this.updatingOrder.set(order.orderNumber);
    this.api.updateOrderStatus(order.orderNumber, status).subscribe({
      next: (updated) => {
        this.orders.update((list) =>
          list.map((o) => (o.orderNumber === updated.orderNumber ? updated : o))
        );
        if (this.selectedOrder()?.orderNumber === updated.orderNumber) {
          this.selectedOrder.set(updated);
        }
        this.updatingOrder.set(null);
        this.ui.showToast('Status Updated', `Order ${updated.orderNumber} marked as ${status}.`, 'success');
      },
      error: (err) => {
        this.updatingOrder.set(null);
        this.ui.showToast('Update Failed', err?.error?.message || 'Could not update status.', 'warning');
      },
    });
  }

  openReceipt(order: OrderRecord): void {
    this.selectedOrder.set(order);
  }

  closeReceipt(): void {
    this.selectedOrder.set(null);
  }

  printReceipt(order?: OrderRecord): void {
    if (order) {
      this.selectedOrder.set(order);
      setTimeout(() => window.print(), 100);
    } else {
      window.print();
    }
  }

  logout(): void {
    this.auth.logout();
    this.ui.showToast('Signed Out', 'You have been signed out of the admin portal.', 'info');
    this.router.navigate(['/admin/login']);
  }
}
