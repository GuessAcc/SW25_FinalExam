import { Injectable, inject, signal } from '@angular/core';
import { BLOG_POSTS_DATA } from '../data/blog.data';
import { BlogComment, BlogPost } from '../models/blog.model';
import { ApiService } from './api.service';

const COMMENTS_STORAGE_KEY = 'cozastore_angular_blog_comments_v1';

@Injectable({
  providedIn: 'root',
})
export class BlogService {
  private readonly api = inject(ApiService);
  readonly posts = signal<BlogPost[]>(BLOG_POSTS_DATA);
  private readonly commentsMap = signal<Record<number, BlogComment[]>>(
    this.loadComments()
  );

  constructor() {
    this.api.getBlogPosts().subscribe({
      next: (posts) => {
        if (Array.isArray(posts) && posts.length > 0) {
          this.posts.set(posts);
        }
      },
      error: () => {},
    });
  }

  getById(id: number): BlogPost | undefined {
    return this.posts().find((p) => p.id === id);
  }

  filterPosts(options: {
    search?: string;
    category?: string;
    archive?: string;
    tag?: string;
  }): BlogPost[] {
    const q = (options.search || '').trim().toLowerCase();
    return this.posts().filter((post) => {
      if (options.category && !post.categories.includes(options.category)) {
        return false;
      }
      if (options.archive && post.archiveKey !== options.archive) {
        return false;
      }
      if (options.tag && !post.tags.includes(options.tag)) {
        return false;
      }
      if (q) {
        const text = [
          post.title,
          post.excerpt,
          ...post.categories,
          ...post.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }

  getComments(postId: number): BlogComment[] {
    const post = this.getById(postId);
    const saved = this.commentsMap()[postId] ?? [];
    return [...saved, ...(post?.initialComments ?? [])];
  }

  addComment(
    postId: number,
    comment: Omit<BlogComment, 'id' | 'date'>
  ): BlogComment {
    const newComment: BlogComment = {
      ...comment,
      id: `bc-${Date.now()}`,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
    };

    this.commentsMap.update((current) => {
      const existing = current[postId] ?? [];
      return {
        ...current,
        [postId]: [newComment, ...existing],
      };
    });

    this.saveComments();
    this.api.addBlogComment(postId, comment).subscribe({
      next: (saved) => {
        this.commentsMap.update((current) => ({
          ...current,
          [postId]: (current[postId] ?? []).map((c) =>
            c.id === newComment.id ? saved : c
          ),
        }));
        this.saveComments();
      },
      error: () => {},
    });
    return newComment;
  }

  private loadComments(): Record<number, BlogComment[]> {
    try {
      const raw = localStorage.getItem(COMMENTS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  private saveComments(): void {
    try {
      localStorage.setItem(
        COMMENTS_STORAGE_KEY,
        JSON.stringify(this.commentsMap())
      );
    } catch {
      // Ignore storage errors
    }
  }
}
