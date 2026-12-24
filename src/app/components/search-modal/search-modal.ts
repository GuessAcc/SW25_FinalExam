import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UiService } from '../../services/ui.service';

@Component({
  selector: 'app-search-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search-modal.html',
})
export class SearchModalComponent {
  readonly ui = inject(UiService);
  private readonly router = inject(Router);
  readonly query = signal('');

  onSubmit(): void {
    const q = this.query().trim();
    this.ui.closeSearch();
    this.router.navigate(['/product'], {
      queryParams: q ? { q } : {},
    });
    this.query.set('');
  }
}
