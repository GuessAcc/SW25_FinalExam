import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiService } from '../../services/ui.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="coza-toast-container" aria-live="polite" aria-atomic="true">
      @for (toast of ui.toasts(); track toast.id) {
        <div class="coza-toast" [ngClass]="'toast-' + toast.type">
          <div>
            <div class="coza-toast-title">{{ toast.title }}</div>
            @if (toast.text) {
              <div class="coza-toast-text">{{ toast.text }}</div>
            }
          </div>
          <button
            type="button"
            class="coza-toast-close"
            aria-label="Close notification"
            (click)="ui.dismissToast(toast.id)"
          >
            &times;
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  readonly ui = inject(UiService);
}
