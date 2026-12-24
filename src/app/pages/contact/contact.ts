import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { STORE_INFO } from '../../data/store.data';
import { UiService } from '../../services/ui.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Title page -->
    <section class="bg-img1 txt-center p-lr-15 p-tb-92" style="background-image: url('images/bg-01.jpg');">
      <h2 class="ltext-105 cl0 txt-center">Contact</h2>
    </section>

    <!-- Content page -->
    <section class="bg0 p-t-104 p-b-116">
      <div class="container">
        <div class="flex-w flex-tr">
          <div class="size-210 bor10 p-lr-70 p-t-55 p-b-70 p-lr-15-lg w-full-md">
            <form (ngSubmit)="onSubmit()" novalidate>
              <h4 class="mtext-105 cl2 txt-center p-b-30">Send Us A Message</h4>

              <div class="bor8 m-b-20 how-pos4-parent">
                <input
                  class="stext-111 cl2 plh3 size-116 p-l-62 p-r-30"
                  type="email"
                  name="email"
                  placeholder="Your Email Address"
                  [ngModel]="email()"
                  (ngModelChange)="email.set($event)"
                />
                <img class="how-pos4 pointer-none" src="images/icons/icon-email.png" alt="ICON" />
              </div>

              <div class="bor8 m-b-30">
                <textarea
                  class="stext-111 cl2 plh3 size-120 p-lr-28 p-tb-25"
                  name="msg"
                  placeholder="How Can We Help?"
                  [ngModel]="message()"
                  (ngModelChange)="message.set($event)"
                ></textarea>
              </div>

              @if (error()) {
                <span class="field-error p-b-15" role="alert">{{ error() }}</span>
              }

              @if (submitted()) {
                <span class="field-success p-b-15" role="status">
                  Thank you! Your message has been received. We will reply shortly.
                </span>
              }

              <button
                type="submit"
                [disabled]="submitting()"
                class="flex-c-m stext-101 cl0 size-121 bg3 bor1 hov-btn3 p-lr-15 trans-04 pointer border-0"
              >
                {{ submitting() ? 'Sending...' : 'Submit' }}
              </button>
            </form>
          </div>

          <div class="size-210 bor10 flex-w flex-col-m p-lr-93 p-tb-30 p-lr-15-lg w-full-md">
            <div class="flex-w w-full p-b-42">
              <span class="fs-18 cl5 txt-center size-211">
                <span class="lnr lnr-map-marker"></span>
              </span>

              <div class="size-212 p-t-2">
                <span class="mtext-110 cl2">Address</span>
                <p class="stext-115 cl6 size-213 p-t-18">{{ storeInfo.address }}</p>
              </div>
            </div>

            <div class="flex-w w-full p-b-42">
              <span class="fs-18 cl5 txt-center size-211">
                <span class="lnr lnr-phone-handset"></span>
              </span>

              <div class="size-212 p-t-2">
                <span class="mtext-110 cl2">Lets Talk</span>
                <p class="stext-115 cl1 size-213 p-t-18">{{ storeInfo.phone }}</p>
              </div>
            </div>

            <div class="flex-w w-full">
              <span class="fs-18 cl5 txt-center size-211">
                <span class="lnr lnr-envelope"></span>
              </span>

              <div class="size-212 p-t-2">
                <span class="mtext-110 cl2">Sale Support</span>
                <p class="stext-115 cl1 size-213 p-t-18">{{ storeInfo.email }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Map (OpenStreetMap embed replacing broken Google Maps API key script) -->
    <div class="coza-map-wrapper">
      <iframe
        title="Coza Store Phnom Penh Location"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        src="https://www.openstreetmap.org/export/embed.html?bbox=104.8650%2C11.5450%2C104.9250%2C11.5850&layer=mapnik&marker=11.5650%2C104.8950"
      ></iframe>
    </div>
  `,
})
export class ContactComponent {
  private readonly ui = inject(UiService);
  private readonly api = inject(ApiService);
  readonly storeInfo = STORE_INFO;

  readonly email = signal('');
  readonly message = signal('');
  readonly error = signal('');
  readonly submitted = signal(false);
  readonly submitting = signal(false);

  onSubmit(): void {
    if (this.submitting()) return;

    const email = this.email().trim();
    const msg = this.message().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailRegex.test(email)) {
      this.error.set('Please enter a valid email address.');
      this.submitted.set(false);
      return;
    }

    if (msg.length < 5) {
      this.error.set('Please write a message (at least 5 characters).');
      this.submitted.set(false);
      return;
    }

    this.error.set('');
    this.submitted.set(false);
    this.submitting.set(true);
    this.api.sendContactMessage(email, msg).subscribe({
      next: () => {
        this.submitting.set(false);
        this.submitted.set(true);
        this.email.set('');
        this.message.set('');
        this.ui.showToast('Message sent!', 'Saved to API — we will get back to you soon.', 'success');
      },
      error: (err) => {
        this.submitting.set(false);
        this.submitted.set(false);
        this.error.set(
          err?.error?.message || 'We could not send your message. Please try again in a moment.'
        );
        this.ui.showToast('Message Not Sent', 'Your message is still here. Please try again.', 'error');
      },
    });
  }
}
