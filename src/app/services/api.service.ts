import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartItem, CheckoutInfo, Product, ProductReview } from '../models/product.model';
import { BlogComment, BlogPost } from '../models/blog.model';
import { OrderRecord, OrderStatus } from '../models/auth.model';

export interface CouponValidationResponse {
  valid: boolean;
  code: string;
  discountRate: number;
  message: string;
}

export interface CreateOrderPayload extends CheckoutInfo {
  shippingMethod: 'standard' | 'express';
  couponCode: string;
  items: {
    productId: number;
    qty: number;
    size: string;
    color: string;
  }[];
}

export interface CartApiResponse {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  itemId?: string;
  removedItemId?: string;
}

export interface WishlistApiResponse {
  count: number;
  productIds: number[];
  products: Product[];
  added?: boolean;
  message?: string;
}

export interface OrderResponse {
  orderNumber: string;
  status: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = environment.apiUrl;
  readonly swaggerUrl = environment.swaggerUrl;

  readonly isOnline = signal<boolean | null>(null);

  checkHealth(): Observable<{ status: string; swagger: string }> {
    return this.http.get<{ status: string; swagger: string }>(`${this.baseUrl}/health`).pipe(
      tap(() => this.isOnline.set(true)),
      catchError((err) => {
        this.isOnline.set(false);
        return throwError(() => err);
      })
    );
  }

  getProducts(filters?: {
    category?: string;
    search?: string;
    color?: string;
    tag?: string;
    priceRange?: string;
    sort?: string;
  }): Observable<Product[]> {
    let params = new HttpParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params = params.set(key, value);
      });
    }
    return this.http.get<Product[]>(`${this.baseUrl}/products`, { params }).pipe(
      tap(() => this.isOnline.set(true))
    );
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/products/${id}`);
  }

  createProduct(product: Partial<Product> & { name: string; price: number }): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}/products`, product);
  }

  getCart(): Observable<CartApiResponse> {
    return this.http.get<CartApiResponse>(`${this.baseUrl}/cart`);
  }

  addToCart(payload: {
    productId: number;
    qty: number;
    size: string;
    color: string;
  }): Observable<CartApiResponse> {
    return this.http.post<CartApiResponse>(`${this.baseUrl}/cart`, payload);
  }

  updateCartItem(itemId: string, qty: number): Observable<CartApiResponse> {
    return this.http.put<CartApiResponse>(`${this.baseUrl}/cart/${encodeURIComponent(itemId)}`, { qty });
  }

  removeFromCart(itemId: string): Observable<CartApiResponse> {
    return this.http.delete<CartApiResponse>(`${this.baseUrl}/cart/${encodeURIComponent(itemId)}`);
  }

  clearCart(): Observable<CartApiResponse> {
    return this.http.delete<CartApiResponse>(`${this.baseUrl}/cart`);
  }

  getWishlist(): Observable<WishlistApiResponse> {
    return this.http.get<WishlistApiResponse>(`${this.baseUrl}/wishlist`);
  }

  addToWishlist(productId: number): Observable<WishlistApiResponse> {
    return this.http.post<WishlistApiResponse>(`${this.baseUrl}/wishlist`, { productId });
  }

  removeFromWishlist(productId: number): Observable<WishlistApiResponse> {
    return this.http.delete<WishlistApiResponse>(`${this.baseUrl}/wishlist/${productId}`);
  }

  clearWishlist(): Observable<WishlistApiResponse> {
    return this.http.delete<WishlistApiResponse>(`${this.baseUrl}/wishlist`);
  }

  getProductReviews(productId: number): Observable<ProductReview[]> {
    return this.http.get<ProductReview[]>(`${this.baseUrl}/products/${productId}/reviews`);
  }

  addProductReview(
    productId: number,
    review: Omit<ProductReview, 'id' | 'date'>
  ): Observable<ProductReview> {
    return this.http.post<ProductReview>(
      `${this.baseUrl}/products/${productId}/reviews`,
      review
    );
  }

  validateCoupon(code: string): Observable<CouponValidationResponse> {
    return this.http.post<CouponValidationResponse>(
      `${this.baseUrl}/coupons/validate`,
      { code }
    );
  }

  createOrder(payload: CreateOrderPayload): Observable<OrderRecord> {
    return this.http.post<OrderRecord>(`${this.baseUrl}/orders`, payload);
  }

  getMyOrders(): Observable<OrderRecord[]> {
    return this.http.get<OrderRecord[]>(`${this.baseUrl}/orders/my`);
  }

  getAllOrders(): Observable<OrderRecord[]> {
    return this.http.get<OrderRecord[]>(`${this.baseUrl}/orders`);
  }

  getOrderByNumber(orderNumber: string): Observable<OrderRecord> {
    return this.http.get<OrderRecord>(`${this.baseUrl}/orders/${encodeURIComponent(orderNumber)}`);
  }

  updateOrderStatus(orderNumber: string, status: OrderStatus): Observable<OrderRecord> {
    return this.http.put<OrderRecord>(
      `${this.baseUrl}/orders/${encodeURIComponent(orderNumber)}/status`,
      { status }
    );
  }

  getBlogPosts(): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(`${this.baseUrl}/blog`);
  }

  getBlogPostById(id: number): Observable<BlogPost> {
    return this.http.get<BlogPost>(`${this.baseUrl}/blog/${id}`);
  }

  getBlogComments(postId: number): Observable<BlogComment[]> {
    return this.http.get<BlogComment[]>(`${this.baseUrl}/blog/${postId}/comments`);
  }

  addBlogComment(
    postId: number,
    comment: Omit<BlogComment, 'id' | 'date'>
  ): Observable<BlogComment> {
    return this.http.post<BlogComment>(
      `${this.baseUrl}/blog/${postId}/comments`,
      comment
    );
  }

  sendContactMessage(email: string, message: string): Observable<{ id: string }> {
    return this.http.post<{ id: string }>(`${this.baseUrl}/contact`, { email, message });
  }

  subscribeNewsletter(email: string): Observable<{ subscribed: boolean; message: string }> {
    return this.http.post<{ subscribed: boolean; message: string }>(
      `${this.baseUrl}/newsletter`,
      { email }
    );
  }
}
