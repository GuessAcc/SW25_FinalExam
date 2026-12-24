import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BlogService } from '../../services/blog.service';
import { ProductService } from '../../services/product.service';
import { BLOG_ARCHIVES, BLOG_CATEGORIES } from '../../data/blog.data';
import { AVAILABLE_TAGS } from '../../data/products.data';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './blog.html',
})
export class BlogComponent {
  readonly blogService = inject(BlogService);
  private readonly productService = inject(ProductService);

  readonly categories = BLOG_CATEGORIES;
  readonly archives = BLOG_ARCHIVES;
  readonly tags = AVAILABLE_TAGS;
  readonly featuredProducts = computed(() => this.productService.getFeatured(3));

  readonly search = signal('');
  readonly selectedCategory = signal('');
  readonly selectedArchive = signal('');
  readonly selectedTag = signal('');

  readonly filteredPosts = computed(() =>
    this.blogService.filterPosts({
      search: this.search(),
      category: this.selectedCategory(),
      archive: this.selectedArchive(),
      tag: this.selectedTag(),
    })
  );

  setCategory(cat: string): void {
    this.selectedCategory.set(this.selectedCategory() === cat ? '' : cat);
  }

  setArchive(archive: string): void {
    this.selectedArchive.set(this.selectedArchive() === archive ? '' : archive);
  }

  setTag(tag: string): void {
    this.selectedTag.set(this.selectedTag() === tag ? '' : tag);
  }

  clearFilters(): void {
    this.search.set('');
    this.selectedCategory.set('');
    this.selectedArchive.set('');
    this.selectedTag.set('');
  }
}
