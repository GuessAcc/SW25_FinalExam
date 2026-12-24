import { Injectable, inject, signal } from '@angular/core';
import { PRODUCTS_DATA } from '../data/products.data';
import { Product, ProductFilter, ProductReview } from '../models/product.model';
import { ApiService } from './api.service';

const REVIEWS_STORAGE_KEY = 'cozastore_angular_reviews_v1';

const DEFAULT_REVIEWS: Record<number, ProductReview[]> = {
  1: [
    {
      id: 'r-1',
      author: 'Ariana Grande',
      email: 'ariana@example.com',
      rating: 5,
      comment:
        'Super comfortable fabric and the ruffle detail looks even better in person. True to size!',
      date: 'Feb 12, 2026',
    },
  ],
  4: [
    {
      id: 'r-2',
      author: 'sokha.lim',
      email: 'sokha@example.com',
      rating: 5,
      comment:
        'Gorgeous trench coat! Lightweight enough for breezy evenings and looks very tailored.',
      date: 'Mar 04, 2026',
    },
  ],
};

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly api = inject(ApiService);
  readonly allProducts = signal<Product[]>(PRODUCTS_DATA);
  private readonly reviewsMap = signal<Record<number, ProductReview[]>>(
    this.loadReviews()
  );

  constructor() {
    this.refreshFromApi();
  }

  refreshFromApi(): void {
    this.api.getProducts().subscribe({
      next: (products) => {
        if (Array.isArray(products) && products.length > 0) {
          this.allProducts.set(products);
        }
      },
      error: () => {
        // Gracefully keep local seed data when API server is offline
      },
    });
  }

  loadReviewsFromApi(productId: number): void {
    this.api.getProductReviews(productId).subscribe({
      next: (reviews) => {
        if (Array.isArray(reviews)) {
          this.reviewsMap.update((current) => ({
            ...current,
            [productId]: reviews,
          }));
          this.saveReviews();
        }
      },
      error: () => {},
    });
  }

  getById(id: number): Product | undefined {
    return this.allProducts().find((p) => p.id === id);
  }

  getRelated(product: Product, limit = 4): Product[] {
    const sameCategory = this.allProducts().filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const others = this.allProducts().filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, limit);
  }

  getFeatured(limit = 3): Product[] {
    return this.allProducts()
      .filter((p) => p.isFeatured)
      .slice(0, limit);
  }

  filterProducts(filter: ProductFilter): Product[] {
    const query = filter.search.trim().toLowerCase();

    let result = this.allProducts().filter((product) => {
      if (filter.category !== 'all' && product.category !== filter.category) {
        return false;
      }

      if (filter.color && !product.colors.includes(filter.color)) {
        return false;
      }

      if (filter.tag && !product.tags.includes(filter.tag)) {
        return false;
      }

      if (filter.priceRange !== 'all') {
        const p = product.price;
        if (filter.priceRange === '0-50' && p > 50) return false;
        if (filter.priceRange === '50-100' && (p < 50 || p > 100)) return false;
        if (filter.priceRange === '100-150' && (p < 100 || p > 150)) return false;
        if (filter.priceRange === '150-200' && (p < 150 || p > 200)) return false;
        if (filter.priceRange === '200+' && p < 200) return false;
      }

      if (query) {
        const haystack = [
          product.name,
          product.category,
          product.description,
          ...product.tags,
          ...product.colors,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    switch (filter.sort) {
      case 'popularity':
        result = [...result].sort((a, b) => b.popularity - a.popularity);
        break;
      case 'rating':
        result = [...result].sort((a, b) => b.rating - a.rating);
        break;
      case 'newness':
        result = [...result].sort(
          (a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || b.id - a.id
        );
        break;
      case 'price-asc':
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      default:
        break;
    }

    return result;
  }

  getReviews(productId: number): ProductReview[] {
    return this.reviewsMap()[productId] ?? [];
  }

  addReview(
    productId: number,
    review: Omit<ProductReview, 'id' | 'date'>
  ): ProductReview {
    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
    };

    this.reviewsMap.update((current) => {
      const existing = current[productId] ?? [];
      return {
        ...current,
        [productId]: [newReview, ...existing],
      };
    });

    this.saveReviews();
    this.api.addProductReview(productId, review).subscribe({
      next: (saved) => {
        this.reviewsMap.update((current) => ({
          ...current,
          [productId]: (current[productId] ?? []).map((r) =>
            r.id === newReview.id ? saved : r
          ),
        }));
        this.saveReviews();
      },
      error: () => {},
    });
    return newReview;
  }

  private loadReviews(): Record<number, ProductReview[]> {
    try {
      const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (!raw) return DEFAULT_REVIEWS;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : DEFAULT_REVIEWS;
    } catch {
      return DEFAULT_REVIEWS;
    }
  }

  private saveReviews(): void {
    try {
      localStorage.setItem(
        REVIEWS_STORAGE_KEY,
        JSON.stringify(this.reviewsMap())
      );
    } catch {
      // Ignore storage errors
    }
  }
}
