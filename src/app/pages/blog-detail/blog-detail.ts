import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { BlogService } from '../../services/blog.service';
import { ProductService } from '../../services/product.service';
import { ApiService } from '../../services/api.service';
import { UiService } from '../../services/ui.service';
import { BlogPost } from '../../models/blog.model';
import { AVAILABLE_TAGS } from '../../data/products.data';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './blog-detail.html',
})
export class BlogDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly blogService = inject(BlogService);
  private readonly productService = inject(ProductService);
  private readonly api = inject(ApiService);
  private readonly ui = inject(UiService);

  readonly post = signal<BlogPost | null>(null);
  readonly featuredProducts = computed(() => this.productService.getFeatured(3));
  readonly tags = AVAILABLE_TAGS;

  readonly commentContent = signal('');
  readonly commentName = signal('');
  readonly commentEmail = signal('');
  readonly commentWebsite = signal('');
  readonly commentError = signal('');

  readonly comments = computed(() => {
    const p = this.post();
    return p ? this.blogService.getComments(p.id) : [];
  });

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap((params) => {
        const id = Number(params.get('id'));
        if (!Number.isInteger(id) || id < 1) return of(null);
        const localPost = this.blogService.getById(id);
        return localPost
          ? of(localPost)
          : this.api.getBlogPostById(id).pipe(catchError(() => of(null)));
      })
    ).subscribe((found) => {
      this.post.set(found);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  submitComment(): void {
    const p = this.post();
    if (!p) return;

    const name = this.commentName().trim();
    const email = this.commentEmail().trim();
    const content = this.commentContent().trim();

    if (!name || !email || !content) {
      this.commentError.set('Please fill in your comment, name, and email.');
      return;
    }

    this.blogService.addComment(p.id, {
      author: name,
      email,
      website: this.commentWebsite().trim() || undefined,
      content,
    });

    this.commentError.set('');
    this.commentContent.set('');
    this.commentName.set('');
    this.commentEmail.set('');
    this.commentWebsite.set('');
    this.ui.showToast('Comment posted!', 'Thanks for joining the conversation.', 'success');
  }
}
