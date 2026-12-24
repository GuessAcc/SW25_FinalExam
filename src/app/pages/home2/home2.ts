import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BANNERS_HOME2, HERO_SLIDES_HOME2 } from '../../data/store.data';
import { ProductService } from '../../services/product.service';
import { BlogService } from '../../services/blog.service';
import { HeroSliderComponent } from '../../components/hero-slider/hero-slider';
import { ProductCardComponent } from '../../components/product-card/product-card';

type OverviewTab = 'best-seller' | 'featured' | 'sale' | 'top-rate';

@Component({
  selector: 'app-home2',
  standalone: true,
  imports: [CommonModule, RouterLink, HeroSliderComponent, ProductCardComponent],
  templateUrl: './home2.html',
})
export class Home2Component {
  private readonly productService = inject(ProductService);
  private readonly blogService = inject(BlogService);

  readonly slides = HERO_SLIDES_HOME2;
  readonly banners = BANNERS_HOME2;
  readonly activeTab = signal<OverviewTab>('best-seller');

  readonly tabs: { key: OverviewTab; label: string }[] = [
    { key: 'best-seller', label: 'Best Seller' },
    { key: 'featured', label: 'Featured' },
    { key: 'sale', label: 'Sale' },
    { key: 'top-rate', label: 'Top Rate' },
  ];

  readonly tabProducts = computed(() => {
    const all = this.productService.allProducts();
    switch (this.activeTab()) {
      case 'best-seller':
        return all.filter((p) => p.isBestSeller).slice(0, 8);
      case 'featured':
        return all.filter((p) => p.isFeatured).slice(0, 8);
      case 'sale':
        return all.filter((p) => p.isSale).slice(0, 8);
      case 'top-rate':
        return [...all].sort((a, b) => b.rating - a.rating).slice(0, 8);
    }
  });

  readonly recentPosts = computed(() => this.blogService.posts().slice(0, 3));
}
