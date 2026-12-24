import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { UiService } from '../../services/ui.service';
import { ProductCardComponent } from '../../components/product-card/product-card';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ProductCardComponent],
  templateUrl: './product-detail.html',
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly api = inject(ApiService);
  private readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  private readonly ui = inject(UiService);

  readonly product = signal<Product | null>(null);
  readonly relatedProducts = signal<Product[]>([]);
  readonly activeImage = signal('');
  readonly selectedSize = signal('');
  readonly selectedColor = signal('');
  readonly qty = signal(1);
  readonly activeTab = signal<'description' | 'info' | 'reviews'>('description');

  // Review form state
  readonly reviewRating = signal(5);
  readonly reviewHoverRating = signal(0);
  readonly reviewComment = signal('');
  readonly reviewName = signal('');
  readonly reviewEmail = signal('');
  readonly reviewError = signal('');

  readonly reviews = computed(() => {
    const p = this.product();
    return p ? this.productService.getReviews(p.id) : [];
  });

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap((params) => {
        const id = Number(params.get('id'));
        if (!Number.isInteger(id) || id < 1) return of(null);
        const localProduct = this.productService.getById(id);
        return localProduct
          ? of(localProduct)
          : this.api.getProductById(id).pipe(catchError(() => of(null)));
      })
    ).subscribe((found) => {
      if (!found) {
        this.product.set(null);
        this.relatedProducts.set([]);
        return;
      }
      this.product.set(found);
      this.activeImage.set(found.gallery[0] || found.image);
      this.selectedSize.set('');
      this.selectedColor.set('');
      this.qty.set(1);
      this.activeTab.set('description');
      this.relatedProducts.set(this.productService.getRelated(found, 4));
      this.productService.loadReviewsFromApi(found.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  selectImage(img: string): void {
    this.activeImage.set(img);
  }

  decreaseQty(): void {
    this.qty.update((q) => (q > 1 ? q - 1 : 1));
  }

  increaseQty(): void {
    this.qty.update((q) => Math.min(99, q + 1));
  }

  onQtyInput(val: number): void {
    const n = Math.floor(Number(val));
    this.qty.set(Number.isNaN(n) || n < 1 ? 1 : Math.min(99, n));
  }

  addToCart(): void {
    const p = this.product();
    if (!p) return;
    const missingOptions = [
      ...(p.sizes.length && !this.selectedSize() ? ['size'] : []),
      ...(p.colors.length && !this.selectedColor() ? ['color'] : []),
    ];
    if (missingOptions.length) {
      this.ui.showToast(
        'Choose your options',
        `Please select a ${missingOptions.join(' and ')} before adding this item.`,
        'warning'
      );
      return;
    }
    this.cart.addItem(p, this.qty(), this.selectedSize(), this.selectedColor());
    this.ui.showToast(p.name, `Added ${this.qty()} item(s) to cart!`, 'success');
  }

  toggleWishlist(): void {
    const p = this.product();
    if (!p) return;
    const added = this.wishlist.toggle(p.id);
    this.ui.showToast(
      p.name,
      added ? 'Added to wishlist!' : 'Removed from wishlist.',
      added ? 'success' : 'info'
    );
  }

  submitReview(): void {
    const p = this.product();
    if (!p) return;

    const name = this.reviewName().trim();
    const email = this.reviewEmail().trim();
    const comment = this.reviewComment().trim();

    if (!name || !email || !comment) {
      this.reviewError.set('Please fill in your name, email, and review.');
      return;
    }

    this.productService.addReview(p.id, {
      author: name,
      email,
      rating: this.reviewRating(),
      comment,
    });

    this.reviewError.set('');
    this.reviewName.set('');
    this.reviewEmail.set('');
    this.reviewComment.set('');
    this.reviewRating.set(5);
    this.ui.showToast('Review submitted!', 'Thank you for your feedback.', 'success');
  }
}
