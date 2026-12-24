import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PAYMENT_ICONS, STORE_INFO } from '../../data/store.data';
import { UiService } from '../../services/ui.service';
import { ApiService } from '../../services/api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './footer.html',
})
export class FooterComponent {
  private readonly ui = inject(UiService);
  private readonly api = inject(ApiService);

  readonly storeInfo = STORE_INFO;
  readonly paymentIcons = PAYMENT_ICONS;
  readonly swaggerUrl = environment.swaggerUrl;
  readonly currentYear = new Date().getFullYear();

  readonly newsletterEmail = signal('');
  readonly newsletterError = signal('');
  readonly newsletterSubmitting = signal(false);

  onSubscribe(): void {
    if (this.newsletterSubmitting()) return;

    const email = this.newsletterEmail().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailRegex.test(email)) {
      this.newsletterError.set('Please enter a valid email address.');
      return;
    }

    this.newsletterError.set('');
    this.newsletterSubmitting.set(true);
    this.api.subscribeNewsletter(email).subscribe({
      next: (res) => {
        this.newsletterEmail.set('');
        this.newsletterSubmitting.set(false);
        this.ui.showToast('Subscribed!', res.message || 'Thanks for subscribing.', 'success');
      },
      error: (err) => {
        this.newsletterSubmitting.set(false);
        this.newsletterError.set(
          err?.error?.message || 'We could not save your subscription. Please try again.'
        );
        this.ui.showToast('Subscription Failed', 'Please try again in a moment.', 'error');
      },
    });
  }
}
