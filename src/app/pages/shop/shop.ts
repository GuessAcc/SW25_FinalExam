import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProductCategory } from '../../models/product.model';
import { ProductGridComponent } from '../../components/product-grid/product-grid';

const VALID_CATEGORIES: ProductCategory[] = [
  'women',
  'men',
  'bag',
  'shoes',
  'watches',
];

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [ProductGridComponent],
  template: `
    <div class="p-t-40">
      <app-product-grid
        [showHeading]="false"
        [initialCategory]="initialCategory()"
        [initialSearch]="initialSearch()"
        [pageSize]="8"
      />
    </div>
  `,
})
export class ShopComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly initialCategory = signal<ProductCategory | 'all'>('all');
  readonly initialSearch = signal('');

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const cat = params.get('category') as ProductCategory | null;
      if (cat && VALID_CATEGORIES.includes(cat)) {
        this.initialCategory.set(cat);
      } else {
        this.initialCategory.set('all');
      }
      this.initialSearch.set(params.get('q') || '');
    });
  }
}
